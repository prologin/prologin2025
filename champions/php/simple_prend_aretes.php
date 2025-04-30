<?php

require('api.php');


// Fonction appelée au début de la partie.
function partie_init()
{
    echo "INIT\n";
}

// Fonction appelée à chaque tour.
function jouer_tour()
{
    echo sprintf("TOUR joueur=%d, tour=%d\n", moi(), tour_actuel());
    $pos = array('tour' => tour_actuel(), 'joueur' => moi());
    debug_position($pos, CAILLOU_BLEU);
    $aretes = aretes_a_jouer(info_couleur_a_jouer());

    if (count($aretes) == 0) {
        echo "0 arete\n";
        return;
    }

    echo sprintf("CAPTURE arete = %d\narete = ", $aretes[0]['id_arete']);
    afficher_arete($aretes[0]);
    $r = capturer_arete($aretes[0]['id_arete']);
    echo sprintf("Valeur (int) retour de la capture d'arete %d\n", $r);
    afficher_erreur($r);
    // TODO
}

// Fonction appelée après chaque fusion.
function post_fusion(joueur, noeuds, arete_capturee)
{
    echo "FUSION\n";
}

// Fonction appelée à la fin de la partie.
function partie_fin()
{
    echo "FIN\n";
}
