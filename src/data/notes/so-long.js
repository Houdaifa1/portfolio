export const soLong = [
  ['A map is a text file', [
    'Every level is a `.ber` file made of a few characters. Changing the game means changing a text file.',
    { table: [
      ['Character', 'Tile'],
      ['`1`', 'Wall'],
      ['`0`', 'Floor'],
      ['`P`', 'The player, exactly one'],
      ['`C`', 'A dot to eat, at least one'],
      ['`E`', 'The exit, exactly one'],
      ['`V`', 'An enemy'],
    ] },
  ]],
  ['Checked before it starts', [
    'The map must be a rectangle closed by walls, with one player, one exit, and at least one dot. After that comes the interesting part: can the level be won?',
    'A recursive search starts from every dot and tries to walk to the player. It marks each tile that it has visited, so it never goes in circles.',
    { file: 'map_check_utils.c', code: String.raw`if (map[j][i] == 'P')
	return (1);
if (map[j][i] == 'E' && info->x == 'C')
	return (0);
if (map[j][i] == '0' || map[j][i] == 'E' || map[j][i] == 'C')
{
	map[j][i] = map[j][i] + 3;
	info->r = check_path_to_p(map, j + 1, i, info);
	if (info->r == 1)
		return (info->r);`, note: 'shortened' },
    'Adding 3 turns `0` into `3`, `C` into `F`, and `E` into `H`. The tile is marked, and subtracting 3 gives the old map back without a copy.',
    'While it looks for the dots, the exit counts as a wall. A dot that can only be reached through the exit would end the game too early, so that map is refused.',
  ]],
  ['Drawing only what changed', [
    'Each tile is 50 pixels wide. The game draws a tile again only when something moved on it. The player has a different image for each direction and another one for eating a dot.',
  ]],
  ['Enemies', [
    'In the C version, an enemy beside you steps into the tile you just left. The browser version goes further: three ghosts hunt you through the maze, one behind you, one ahead of you, and one from the side.',
  ]],
  ['Maps to test', [
    'These are the files that break most first versions. Each one should print `Error` and a reason, and free its memory.',
    { list: [
      'A line that is shorter than the others',
      'A hole in the wall around the map',
      'Two players, two exits, or no dot',
      'A dot closed in by walls',
      'A dot behind the exit',
      'An empty file',
    ] },
  ]],
];
