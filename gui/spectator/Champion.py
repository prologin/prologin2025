import asyncio
import logging

from api import tour_actuel, dump_tour_actuel
from server import start_server, stop_server, next_turn

loop = asyncio.get_event_loop()
log = logging.getLogger("champion")


def partie_init():
    loop.run_until_complete(start_server())
    log.info("Spectator started!")
    loop.run_until_complete(next_turn(dump_tour_actuel()))


def jouer_tour():
    log.debug(f"Turn: {tour_actuel()}")
    loop.run_until_complete(next_turn(dump_tour_actuel()))


def post_fusion(joueur, noeuds, aretes_capturees):
    pass


def partie_fin():
    log.debug("Game ended, waiting for final call")
    loop.run_until_complete(next_turn(dump_tour_actuel()))
    log.debug("Closing...")
    loop.run_until_complete(stop_server())
    log.info("Spectator ended")
