import asyncio
import logging

from api import tour_actuel, moi
from server import start_server, stop_server, next_turn, next_turn_in_game

loop = asyncio.get_event_loop()
log = logging.getLogger("champion")


def partie_init():
    loop.run_until_complete(start_server())
    log.info("Spectator started!")
    if moi() < 3:
        log.warning("Spectator is running in igui mode! Remember to disable stechec2 timeout")
    loop.run_until_complete(next_turn())


def jouer_tour():
    log.debug(f"Turn: {tour_actuel()}")
    loop.run_until_complete(next_turn_in_game())


def partie_fin():
    if moi() > 2:
        log.debug("Game ended, waiting for final call")
        loop.run_until_complete(next_turn())
        log.debug("Closing...")
        loop.run_until_complete(stop_server())
        log.info("Spectator ended")
    else:
        log.debug("Game ended as IGUI, terminating")
        loop.run_until_complete(next_turn(force_ending=True))
        loop.run_until_complete(stop_server())
