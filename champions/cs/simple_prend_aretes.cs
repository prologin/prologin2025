using System;

namespace Champion {
    class Champion {


        // Fonction appelée au début de la partie.
        void PartieInit()
        {
            Console.WriteLine("INIT");
        }

        // Fonction appelée à chaque tour.
        void JouerTour()
        {
            Console.WriteLine("TOUR");
            Arete[] aretes = Api.AretesAJouer(Api.InfoCouleursAJouer());
            if (aretes.Length == 0)
                return;
            Api.CapturerArete(aretes[0].IdArete);
            // TODO
        }

        // Fonction appelée à la fin de la partie.
        void PartieFin()
        {
            Console.WriteLine("FIN");
            // TODO
        }
    }
}
