#include "api.hh"
#include <algorithm>
#include <array>
#include <vector>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <random>
#include <chrono>
#include <limits>
#include <cmath>
#include <iostream>

using namespace std;
using Clock = chrono::high_resolution_clock;

// --- State representation and operations for simulation ---
struct State {
    struct NodeInfo { int id, repr, gain, color; };
    struct EdgeInfo { int id, u, v, color; bool free; };

    vector<NodeInfo> nodes;
    vector<EdgeInfo> edges;
    unordered_map<int,int> id2idx;
    unordered_map<int, unordered_set<int>> neighbors;
    paire_couleurs to_play_colors;
    int current_player;
    array<int,2> scores;

    void init() {
        auto carte = info_carte();
        nodes.clear(); edges.clear(); id2idx.clear(); neighbors.clear();
        // build nodes
        for (size_t i = 0; i < carte.noeuds.size(); ++i) {
            auto &n = carte.noeuds[i];
            nodes.push_back({n.id_noeud, n.id_repr, n.gain, n.couleur_noeud});
            id2idx[n.id_noeud] = (int)i;
        }
        // build edges and neighbor graph from captured edges
        for (auto &a : carte.aretes) {
            EdgeInfo e{a.id_arete, a.bout_0, a.bout_1, a.couleur_arete, a.proprietaire==PERSONNE};
            edges.push_back(e);
            if (!e.free) {
                if (a.proprietaire==JOUEUR_1||a.proprietaire==JOUEUR_2) {
                    int ru = nodes[id2idx[e.u]].repr;
                    int rv = nodes[id2idx[e.v]].repr;
                    if (ru!=rv) {
                        neighbors[ru].insert(rv);
                        neighbors[rv].insert(ru);
                    }
                }
            }
        }
        to_play_colors = info_couleurs_a_jouer();
        current_player = moi();
        scores = { score(moi()), score(adversaire()) };
    }

    State clone() const { return *this; }

    bool forms_cycle(int ru, int rv) const {
        if (ru==rv) return true;
        unordered_set<int> vis{ru}; queue<int>q; q.push(ru);
        while(!q.empty()){
            int x=q.front(); q.pop();
            auto it=neighbors.find(x);
            if(it==neighbors.end()) continue;
            for(int y:it->second){
                if(y==rv) return true;
                if(!vis.count(y)){ vis.insert(y); q.push(y); }
            }
        }
        return false;
    }

    vector<int> legal_moves() const {
        vector<int> ret;
        for(auto &e:edges) if(e.free) {
            if(to_play_colors.couleur_0!=-1 && e.color!=to_play_colors.couleur_0
               && e.color!=to_play_colors.couleur_1) continue;
            int ru=nodes[id2idx.at(e.u)].repr;
            int rv=nodes[id2idx.at(e.v)].repr;
            if(ru==rv) continue;
            auto it_u=neighbors.find(ru);
            if(it_u!=neighbors.end() && it_u->second.size()>=2) continue;
            auto it_v=neighbors.find(rv);
            if(it_v!=neighbors.end() && it_v->second.size()>=2) continue;
            ret.push_back(e.id);
        }
        return ret;
    }

    void apply_move(int eid) {
        auto &e = edges[eid]; e.free=false;
        int uidx=id2idx[e.u], vidx=id2idx[e.v];
        int ru=nodes[uidx].repr, rv=nodes[vidx].repr;
        to_play_colors = { nodes[uidx].color, nodes[vidx].color };
        if(forms_cycle(ru,rv)){
            int gain = nodes[uidx].gain + nodes[vidx].gain;
            if(current_player==moi()) scores[0]+=gain; else scores[1]+=gain;
        } else {
            neighbors[ru].insert(rv);
            neighbors[rv].insert(ru);
        }
        current_player = (current_player==moi()? adversaire(): moi());
    }

    bool terminal() const {
        return (legal_moves().empty());
        // if(!carte.free_arete_exists()) return true;
        // if(scores[0]>scores[1] && !carte.free_arete_exists()) return true;
        // return false;
    }
};

// MCTS tree node
struct MCTSNode {
    State state;
    MCTSNode* parent = nullptr;
    vector<MCTSNode*> children;
    int move_from_parent = -1;
    double w=0, n=0;
    bool fully_expanded=false;

    MCTSNode(const State &s, MCTSNode* p=nullptr, int mv=-1)
        : state(s), parent(p), move_from_parent(mv) {}
};

int playout_policy(State st) {
    mt19937_64 gen(constante_k());
    while(true) {
        auto moves=st.legal_moves();
        if(moves.empty()) break;
        uniform_int_distribution<int> dist(0,moves.size()-1);
        int m=moves[dist(gen)];
        st.apply_move(m);
    }
    // cout << "   end sim " << st.scores[0] << " | " << st.scores[1] << endl;
    return (st.scores[0]>st.scores[1])?1:0;
}

MCTSNode* expand(MCTSNode* node) {
    auto moves = node->state.legal_moves();
    unordered_set<int> tried;
    for(auto c: node->children) tried.insert(c->move_from_parent);
    for(int m: moves) {
        if(tried.count(m)) continue;
        State ns = node->state.clone(); ns.apply_move(m);
        auto* child = new MCTSNode(ns,node,m);
        node->children.push_back(child);
        if(node->children.size()==moves.size()) node->fully_expanded=true;
        return child;
    }
    node->fully_expanded=true;
    return node;
}

MCTSNode* best_child(MCTSNode* node, bool adversary = false, double c = std::sqrt(2)) {
    double best = -numeric_limits<double>::infinity();
    MCTSNode* bestn = nullptr;
    for (auto ch : node->children) {
        double uct;
        if (ch->n == 0) {
            uct = numeric_limits<double>::infinity();
        } else {
            double exploitation = adversary
                ? ((ch->n - ch->w) / ch->n)
                : (ch->w / ch->n);
            double exploration = c * sqrt(log(node->n) / ch->n);
            uct = exploitation + exploration;
        }
        // cout << "           sim move " << ch->move_from_parent << " : " << ch->w << "/" << ch->n << endl;
        if (uct > best) {
            best = uct;
            bestn = ch;
        }
    }
    return bestn;
}

MCTSNode* tree_policy(MCTSNode* root) {
    MCTSNode* cur=root;
    while(!cur->state.terminal()){
        if(!cur->fully_expanded) return expand(cur);
        bool adv = (cur->state.current_player != moi());
        cur = best_child(cur, adv);
        // cout << "      sim take " << cur->move_from_parent << endl;
    }
    return cur;
}

void backpropagate(MCTSNode* node,int result){
    for(auto p=node;p;p=p->parent){
        p->n += 1;
        p->w += result;
    }
}

// Main MCTS routine
int MCTS_Search(const State &root_state,double time_limit=0.950) {
    auto start=Clock::now();
    MCTSNode* root=new MCTSNode(root_state);

    while(chrono::duration<double>(Clock::now()-start).count()<time_limit){
        auto* leaf = tree_policy(root);
        int result = playout_policy(leaf->state);
        backpropagate(leaf,result);
    }
    for (auto &c : root->children)
        cout << "Move "<<c->move_from_parent<<": win_rate="<<c->w<<"/"<<c->n<<"="<<(c->w/c->n)<<"\n";
    // choose best child by visits
    auto best = max_element(root->children.begin(),root->children.end(),
        [](MCTSNode* a,MCTSNode* b){return a->n < b->n;});
    int move = (*best)->move_from_parent;
    // cleanup tree (omitted for brevity)
    return move;
}

// --- API callbacks ---
void partie_init() {
    srand(constante_k());
}

void jouer_tour() {
    State root; root.init();
    auto moves = root.legal_moves();
    if(moves.empty()) return;
    int best_move = MCTS_Search(root);
    erreur e = capturer_arete(best_move);
    if(e!=OK) afficher_erreur(e);
}

void partie_fin() {}
