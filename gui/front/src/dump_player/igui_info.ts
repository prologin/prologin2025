import { DumpPlayer } from "./dump_player";

export class IGUI
{
  static isActive = false;
  static canPlay = false;

  static playHint: HTMLElement | null;

  static enable(playerId: number) {
    const btn = document.getElementById("turn-skip-btn") as HTMLElement;
    btn.style.display = "block";
    btn.addEventListener("click", async () => {
      DumpPlayer.skipTurn();
    });

    const me1 = document.getElementById("player-1__me") as HTMLElement;
    const me2 = document.getElementById("player-2__me") as HTMLElement;

    if (playerId === 1)
      me1.style.display = "block";
    else
      me2.style.display = "block";

    this.isActive = true;

  }

  static setCanPlay(play: boolean) {
    this.canPlay = play;
    if (this.playHint == null)
      this.playHint = document.getElementById("play-hint") as HTMLElement;

    this.playHint.style.display = play ? "block" : "none";
  }

  static selectEdge(id: number) {
    DumpPlayer.selectEdge(id);
  }
}
