"""Gera um CSV de batalhas **sintético** (nenhum jogador real) no formato publicado pela ingestão.

Serve para as capturas do README e para testar a página sem dados de pessoas. O resultado depende só da semente.

Uso: python3 tools/gerar_csv_exemplo.py SAIDA   # grava SAIDA/jogador/P0Y8L2C.csv e SAIDA/jogador/P0Y8L2C.json
Depois: servir SAIDA com o cabeçalho CORS e abrir ?jogador=P0Y8L2C (ver `docs/retomada.md`).
"""
import csv
import hashlib
import json
import pathlib
import random
import sys
from datetime import datetime, timedelta, timezone

TAG, NOME = "P0Y8L2C", "Rei do Elixir"
COLUNAS = (
    "battle_id battle_time type game_mode_id game_mode_name arena_id arena_name is_ladder_tournament deck_selection league_number "
    "result crowns opponent_crowns starting_trophies trophy_change elixir_leaked king_tower_hp princess_towers_hp teammate_id "
    "opponent_count opponent_id opponent_starting_trophies opponent_trophy_change opponent_elixir_leaked opponent_king_tower_hp "
    "opponent_princess_towers_hp deck_ids deck_names deck_levels deck_evolution_levels opponent_deck_ids opponent_deck_names "
    "opponent_deck_levels opponent_deck_evolution_levels"
).split()

CARTAS = {
    "Hog Rider": 26000021, "Fireball": 28000000, "Musketeer": 26000014, "Ice Spirit": 26000030, "Skeletons": 26000010, "Cannon": 27000000,
    "The Log": 28000011, "Ice Golem": 26000038, "Valkyrie": 26000011, "Witch": 26000007, "Arrows": 28000001, "Goblin Gang": 26000041,
    "Mega Knight": 26000055, "Bats": 26000049, "Zap": 28000008, "Knight": 26000000, "Miner": 26000032, "Poison": 28000004,
    "Tesla": 27000006, "Electro Wizard": 26000042, "Lightning": 28000007, "Balloon": 26000006, "Lava Hound": 26000029, "Golem": 26000009,
}
MEUS = ["Hog Rider", "Fireball", "Musketeer", "Ice Spirit", "Skeletons", "Cannon", "The Log", "Ice Golem"]
OPONENTES = [
    ["Mega Knight", "Bats", "Zap", "Knight", "Miner", "Poison", "Tesla", "Skeletons"],
    ["Hog Rider", "Valkyrie", "Fireball", "Musketeer", "Zap", "Cannon", "Ice Spirit", "The Log"],
    ["Golem", "Witch", "Lightning", "Electro Wizard", "Bats", "Arrows", "Knight", "Skeletons"],
    ["Balloon", "Lava Hound", "Arrows", "Zap", "Tesla", "Ice Golem", "Musketeer", "Bats"],
    ["Witch", "Valkyrie", "Goblin Gang", "Arrows", "Cannon", "Hog Rider", "Fireball", "The Log"],
    ["Miner", "Poison", "Knight", "Bats", "Zap", "Tesla", "Skeletons", "Ice Spirit"],
]


def gerar(destino: pathlib.Path, n: int = 96, semente: int = 12) -> None:
    rnd = random.Random(semente)
    fim = datetime(2026, 12, 1, 21, 40, tzinfo=timezone.utc)
    quando = []
    for dia in range(21):
        for _ in range(rnd.choice([0, 0, 2, 3, 4, 5, 7])):
            quando.append(fim - timedelta(days=dia, hours=rnd.uniform(0, 14), minutes=rnd.uniform(0, 59)))
    quando = sorted(quando)[-n:]
    trofeus, linhas = 14300, []
    for t in quando:
        ranked = rnd.random() < 0.07
        vaza_voce, vaza_adv = max(0, rnd.gauss(3.2, 2.2)), max(0, rnd.gauss(4.0, 2.6))
        # mais elixir vazado pelo adversário e menos pelo jogador pesam a favor (associação criada de propósito)
        p = min(0.9, max(0.2, 0.56 + 0.035 * (vaza_adv - vaza_voce) + (0.03 if 6 <= t.hour <= 12 else 0)))
        venceu = rnd.random() < p
        c, o = (rnd.choice([1, 1, 1, 2, 3]), rnd.choice([0, 0, 0, 1, 2])) if venceu else (rnd.choice([0, 0, 0, 1]), rnd.choice([1, 1, 1, 2, 3]))
        if venceu and c <= o:
            c = o + 1
        if not venceu and c >= o:
            o = c + 1
        mud = None if ranked else (rnd.randint(28, 32) if venceu else -rnd.randint(28, 32))
        deck = OPONENTES[rnd.choices(range(len(OPONENTES)), weights=[5, 4, 3, 2, 3, 3])[0]]
        bid = hashlib.sha256(f"{semente}{t.isoformat()}".encode()).hexdigest()[:16]
        linha = dict.fromkeys(COLUNAS, "")
        linha.update(
            battle_id=bid, battle_time=t.strftime("%Y-%m-%dT%H:%M:%SZ"), type="pathOfLegend" if ranked else "trail",
            game_mode_id="72000006", game_mode_name="Ranked1v1" if ranked else "Ladder", arena_id="168000201", arena_name="Arena de exemplo",
            is_ladder_tournament="false", deck_selection="collection", league_number="1" if not ranked else "7",
            result="win" if venceu else "loss", crowns=c, opponent_crowns=o, starting_trophies="" if ranked else trofeus,
            trophy_change="" if mud is None else mud, elixir_leaked=round(vaza_voce, 2), opponent_elixir_leaked=round(vaza_adv, 2),
            king_tower_hp=rnd.randint(2000, 7800), princess_towers_hp=f"{rnd.randint(300, 4600)};{rnd.randint(300, 4600)}",
            opponent_count="1", opponent_id=hashlib.sha256(f"adv{bid}".encode()).hexdigest()[:16],
            opponent_starting_trophies=trofeus + rnd.randint(-40, 40), opponent_trophy_change="" if mud is None else -mud,
            opponent_king_tower_hp=rnd.randint(2000, 7800), opponent_princess_towers_hp=str(rnd.randint(300, 4800)),
            deck_ids=";".join(str(CARTAS[x]) for x in MEUS), deck_names=";".join(MEUS), deck_levels=";".join(str(rnd.randint(11, 16)) for _ in MEUS),
            opponent_deck_ids=";".join(str(CARTAS[x]) for x in deck), opponent_deck_names=";".join(deck),
            opponent_deck_levels=";".join(str(rnd.randint(11, 16)) for _ in deck),
        )
        linhas.append(linha)
        if mud is not None:
            trofeus += mud
    pasta = destino / "jogador"
    pasta.mkdir(parents=True, exist_ok=True)
    with open(pasta / f"{TAG}.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=COLUNAS)
        w.writeheader()
        w.writerows(linhas)
    (pasta / f"{TAG}.json").write_text(json.dumps({"name": NOME}, ensure_ascii=False), encoding="utf-8")
    print(f"{len(linhas)} batalhas sintéticas em {pasta}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    gerar(pathlib.Path(sys.argv[1]))
