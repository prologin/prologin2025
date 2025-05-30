import { DumpPlayer } from "./dump_player";

export class IGUI
{
  static isActive = false;
  static canPlay = false;

  static enable() {
    const btn = document.getElementById("turn-skip-btn") as HTMLElement;
    btn.style.display = "block";
    btn.addEventListener("click", async () => {
      DumpPlayer.skipTurn();
    });

    this.isActive = true;
  }

  static selectEdge(id: number) {
    DumpPlayer.selectEdge(id);
  }
}
