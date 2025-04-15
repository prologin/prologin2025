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
    if (tour_actuel() <= 15)
    {
      debug_arete(tour_actuel(), CAILLOU_BLEU);
      debug_arete(moi(), CAILLOU_BLEU);
    }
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
