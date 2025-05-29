#include "api.hh"
#include <algorithm>
#include <vector>
#include <array>
#include <random>
#include <chrono>
#include <limits>
#include <cmath>
#include <iostream>

using namespace std;
using Clock = chrono::high_resolution_clock;

// Internal representation of the game state for simulations
struct State {
    struct Node { int id, repr, gain, color; };
    struct Edge { int id, u, v, color; bool free;
        Edge(int i,int a,int b,int c):id(i),u(a),v(b),color(c),free(true){}
    };

    vector<Node> nodes;
    vector<Edge> edges;
    paire_couleurs to_play_colors;
    int current_player;
    array<int,2> scores; // 0: me, 1: opponent

    // Initialize from API snapshot
    void init() {
        auto carte = info_carte();
        nodes.clear(); edges.clear();
        for (auto &n : carte.noeuds) {
            nodes.push_back({n.id_noeud, n.id_repr, n.gain, n.couleur_noeud});
        }
        for (auto &a : carte.aretes) {
            Edge e(a.id_arete, a.bout_0, a.bout_1, a.couleur_arete);
            e.free = (a.proprietaire == PERSONNE);
            edges.push_back(e);
        }
        to_play_colors = info_couleurs_a_jouer();
        current_player = moi();
        scores = { score(moi()), score(adversaire()) };
    }

    // Clone for simulations
    State clone() const { return *this; }

    // Generate legal moves: free edges matching color constraints
    vector<int> legal_moves() const {
        vector<int> moves;
        for (auto &e : edges) {
            if (!e.free) continue;
            if (to_play_colors.couleur_0 == -1 ||
                e.color == to_play_colors.couleur_0 ||
                e.color == to_play_colors.couleur_1) {
                moves.push_back(e.id);
            }
        }
        return moves;
    }

    // Apply a move in simulation: capture edge, update colors, handle cycle scoring
    void apply_move(int eid) {
        auto &e = edges[eid];
        e.free = false;
        // Color constraint for next
        to_play_colors = { nodes[e.u].color, nodes[e.v].color };
        // Check for cycle formation
        vector<int> cycle = { e.u, e.v };
        if (est_un_cycle(cycle)) {
            // approximate: sum gains of endpoints
            int gain = nodes[e.u].gain + nodes[e.v].gain;
            if (current_player == moi()) scores[0] += gain;
            else scores[1] += gain;
        }
        // switch player
        current_player = (current_player == moi() ? adversaire() : moi());
    }

    // Random playout; returns 1 if self wins, 0 else
    int playout() {
        State sim = clone();
        mt19937_64 gen(constante_k());
        while (true) {
            auto moves = sim.legal_moves();
            if (moves.empty()) break;
            int m = moves[gen() % moves.size()];
            sim.apply_move(m);
        }
        return sim.scores[0] > sim.scores[1] ? 1 : 0;
    }
};

// Node in MCTS
struct MCT { int move; double w=0, n=0; MCT(int m): move(m){} };

/// Called at start
void partie_init() {
    srand(constante_k());
}

/// Called each turn
void jouer_tour() {
    auto start = Clock::now();
    State root; root.init();
    auto moves = root.legal_moves();
    if (moves.empty()) return; // no move

    vector<MCT> children;
    for (int m : moves) children.emplace_back(m);

    int iter = 0;
    while (chrono::duration<double>(Clock::now() - start).count() < 0.095 && iter < 100000) {
        // Selection with UCT
        int best_i = 0;
        double best_uct = -numeric_limits<double>::infinity();
        for (int i = 0; i < (int)children.size(); ++i) {
            auto &c = children[i];
            double uct = (c.n == 0 ?
                numeric_limits<double>::infinity() :
                c.w/c.n + sqrt(2*log(iter+1)/c.n));
            if (uct > best_uct) { best_uct = uct; best_i = i; }
        }
        // Simulate
        State sim = root.clone();
        sim.apply_move(children[best_i].move);
        int result = sim.playout();
        // Backpropagate
        children[best_i].n += 1;
        children[best_i].w += result;
        iter++;
    }
    // Sort moves by win rate
    sort(children.begin(), children.end(), [](auto &a, auto &b){
        return (a.w/a.n) > (b.w/b.n);
    });
    // Debug: win rates
    for (auto &c : children)
        cerr << "Move "<<c.move<<": win_rate="<<c.w<<"/"<<c.n<<"="<<(c.w/c.n)<<"\n";

    // Try best valid capture
    for (auto &c : children) {
        if (capturer_arete(c.move) == OK) return;
    }
    // fallback random
    capturer_arete(children[0].move);
}

/// Called at end
void partie_fin() {}
