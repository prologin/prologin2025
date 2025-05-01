// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (c) 2012-2020 Association Prologin <association@prologin.org>

#pragma once


/// Nombre maximal de tours
#define NBR_TOUR_MAX 306

/// Nombre maximal de nœuds
#define NBR_MAX_NOEUDS 150

/// Nombre minimal de nœuds
#define NBR_MIN_NOEUDS 3

/// Ordonnée maximale d'un nœud
#define Y_MAX 100

/// Ordonnée minimale d'un nœud
#define Y_MIN -100

/// Abscisse maximale d'un nœud
#define X_MAX 100

/// Abscisse minimale d'un nœud
#define X_MIN -100

/// Gains maximum d'un nœud
#define GAINS_MAX 100

/// Gains minimum d'un nœud
#define GAINS_MIN -100

/// Nombre maximum de couleurs
#define NBR_COULEUR_MAX 10

/// Nombre minimum de couleurs
#define NBR_COULEUR_MIN 1

/// Nombre maximal de tours sautés
#define NBR_MAX_SAUT 3


/// Erreurs possibles après avoir effectué une action
typedef enum erreur
{
    OK, ///< L'action a été effectuée avec succès
    DEJA_CAPTURE, ///< Cet arête a déjà été capturé
    A_DEJA_JOUE, ///< Vous avez déjà capturé pendant ce tour
    COULEUR_INVALIDE, ///< La couleur de l'arête ne correspond pas à une des couleurs à jouer
    ARETE_INVALIDE, ///< L'arête n'existe pas
    NOEUD_INVALIDE, ///< Le noeud est invalide
} erreur;

/// Appartenance d'une arrête
typedef enum appartenance
{
    PERSONNE, ///< N'appartient à aucun joueur
    INEXISTANT, ///< N'existe plus
    JOUEUR_1, ///< Appartient au joueur 1
    JOUEUR_2, ///< Appartient au joueur 2
} appartenance;

/// Type de caillou de debug
typedef enum caillou_debug
{
    PAS_DE_CAILLOU, ///< Aucun caillou, enlève le caillou présent
    CAILLOU_BLEU, ///< Caillou bleu
    CAILLOU_JAUNE, ///< Caillou jaune
    CAILLOU_ROUGE, ///< Caillou rouge
    CAILLOU_VERT, ///< Caillou vert
} caillou_debug;


/// Position dans la carte, donnée par deux coordonnées
typedef struct position
{
    int x; ///< Abscisse
    int y; ///< Ordonnée
} position;

/// Information d'un nœud
typedef struct noeud
{
    int id_noeud; ///< Identifiant du nœud
    position pos; ///< Position du nœud
    int couleur_noeud; ///< Couleur du super-nœud
    int id_repr; ///< Identifiant du représentant
    int gain; ///< Gain du super-nœud
} noeud;

/// Information d'une arête
typedef struct arete
{
    int id_arete; ///< Identifiant de l'arête
    int bout_0; ///< Identifiant du bout 0 de l'arête
    int bout_1; ///< Identifiant du bout 1 de l'arête
    int couleur_arete; ///< Couleur de l'arête
    appartenance proprietaire; ///< Propriétaire de l'arête
} arete;

/// Information de la carte
typedef struct carte
{
    std::vector<noeud> noeuds; ///< Liste des nœuds actifs
    std::vector<arete> aretes; ///< Liste des arêtes actives
} carte;

/// Paire de couleurs
typedef struct paire_couleurs
{
    int couleur_0; ///< Couleur 0
    int couleur_1; ///< Couleur 1
} paire_couleurs;

/// Informations quant au tour du joueur adverse
typedef struct tour_adverse
{
    std::vector<arete> aretes_capturees; ///< Liste des arêtes capturées par l'adversaire
    std::vector<int> noeuds_fusionnes; ///< Liste des indentifiants des nœuds qui ont été fusionnés pendant le tour adverse
} tour_adverse;

/// Un coup
typedef struct action_hist
{
    int joueur; ///< Joueur ayant effectué le coup
    int arete_id; ///< Identifiant de l'arête ayant été capturée
} action_hist;

/// Description d'une fusion
typedef struct fusion
{
    int tour; ///< Tour de la fusion
    int joueur_fusion; ///< Joueur ayant provoqué la fusion
    int repr; ///< Reprentant de l'iceberg
    std::vector<int> noeuds_fusion; ///< Identifiants des noeuds ayant été fusionnés
    std::vector<int> aretes_fusion; ///< Identifiants des arêtes ayant été fusionnés
} fusion;
