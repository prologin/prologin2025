 // .----------------------------.
// | Chapion de test            |
// | Carte    : Santeny         |
// | Opposant : même algorithme |
// | Créateur : Oscar           |
// '----------------------------'

/*
Captures d'arêtes
Tour J1 J2
0    0
1       1
2    2
3       4
4    7     FUSION
5       12
6    6
7       8
8    9     FUSION
9       14
10   13
11      17 FUSION
12   .. 
13      3
*/


#include "api.h"

#include <stdio.h>

char errors = false;

// Fonction appelée au début de la partie.
void partie_init(void)
{
    printf("INIT\n");
    // TODO
}

// Fonction appelée à chaque tour.
void jouer_tour(void)
{
    int captures[] = {0, 1, 2, 4, 7, 12, 6, 8, 9, 14, 13, 17, -1, 3};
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
    afficher_erreur(r);

    // Partie vérification de bon comportement
    
    if (captures[tour_actuel()] != aretes.items[0].id_arete)
    {
        printf("ERROR: wrong arete taken. Taken = %d, Should_Be = %d\n", aretes.items[0].id_arete, captures[tour_actuel()]);
        position pos = {0, 0};
        debug_position(pos, CAILLOU_ROUGE);
        errors = true;
        return;
    }
    if (tour_actuel() <= 1)
        return;

    printf("derniere arete %d\n", historique().items[historique().length - 1].arete_id);
    printf("avant derniere arete %d\n", historique().items[historique().length - 2].arete_id);
    printf("taille = %ld\n", historique().length);

    if (captures[tour_actuel() - 1] != historique().items[historique().length - 2].arete_id)
    {
        printf("ERROR: wrong arete taken by the other player. Taken = %d, Should_Be = %d\n", historique().items[historique().length - 2].arete_id, captures[tour_actuel() - 1]);
        position pos = {1, 1};
        debug_position(pos, CAILLOU_ROUGE);
        errors = true;
        return;
    }

    printf("OK: no issue\n");
}

// Fonction appelée à la fin de la partie.
void partie_fin(void)
{
    printf("FIN\n");
    printf("tour = %d\n", tour_actuel());
    if (tour_actuel() != 13)
    {
        printf("ERROR: too many turns\n");
        errors = true;
    }

    if (errors == true)
    {
        printf("ERROR: There was an error.\n");
    }
    else
    {
        printf("OK: Everything went fine.\n");
    }
    // TODO
}