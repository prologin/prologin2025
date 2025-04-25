#include "api.h"

#include <stdio.h>

// Fonction appelée au début de la partie.
void partie_init(void)
{
    printf("INIT\n");
    // TODO
}

// Fonction appelée à chaque tour.
void jouer_tour(void)
{
    printf("TOUR joueur=%d, tour=%d\n", moi(), tour_actuel());
    position pos = {tour_actuel(), moi()};
    debug_position(pos, CAILLOU_BLEU);
    arete_array aretes = aretes_a_jouer(info_couleur_a_jouer());
    if (aretes.length == 0)
    {
        printf("0 arete\n");
        return;
    }
    printf("CAPTURE arete = %d\narete = ", aretes.items[0].id_arete);
    afficher_arete(aretes.items[0]);
    int r = capturer_arete(aretes.items[0].id_arete);
    printf("Valeur (int) retour de la capture d'arete %d\n", r);
    afficher_erreur(r);
    // TODO
}

// Fonction appelée après chaque fusion.
void post_fusion(int joueur, noeud_array noeuds, arete_array aretes_capturees)
{
    printf("FUSION\n");
    // TODO
}

// Fonction appelée à la fin de la partie.
void partie_fin(void)
{
    printf("FIN\n");
    // TODO
}