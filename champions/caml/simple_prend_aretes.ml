open Api


let partie_init () : unit =
(** Fonction appelée au début de la partie. *)
    Printf.printf "INIT\n";
    (* TODO *)

    (* Pour s'assurer que les sorties s'affichent *)
    flush stderr;
    flush stdout

let jouer_tour () : unit =
(** Fonction appelée à chaque tour. *)
    Printf.printf "TOUR\n";
    let couleurs = info_couleur_a_jouer() in
    let aretes = aretes_a_jouer(couleurs) in
    if Array.length aretes > 0 then
        let resultat = capturer_arete aretes.(0).id_arete in
        ()
    else
        ()
        ;;

    (* Pour s'assurer que les sorties s'affichent *)
    flush stderr;
    flush stdout

let post_fusion (joueur:int) (noeuds:int array) (arete_capturee:int) : unit =
(** Fonction appelée après chaque fusion. *)
    Printf.printf "FUSION\n";
    (* TODO *)

    (* Pour s'assurer que les sorties s'affichent *)
    flush stderr;
    flush stdout

let partie_fin () : unit =
(** Fonction appelée à la fin de la partie. *)
    Printf.printf "FIN\n";
    (* TODO *)

    (* Pour s'assurer que les sorties s'affichent *)
    flush stderr;
    flush stdout

(* /!\ Ne modifie pas les lignes suivantes, elles sont importantes pour
** l'utilisation du moteur de jeu /!\ *)
let _ =
    Callback.register "ml_partie_init" partie_init;
    Callback.register "ml_jouer_tour" jouer_tour;
    Callback.register "ml_post_fusion" post_fusion;
    Callback.register "ml_partie_fin" partie_fin
