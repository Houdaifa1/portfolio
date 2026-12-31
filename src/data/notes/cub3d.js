export const cub3d = [
  ['One ray for each column', [
    'The window is 1600 pixels wide and the view is 60 degrees, so every frame casts 1600 rays with a very small angle between them. Each ray looks for the first wall and keeps the distance.',
    { steps: [
      'The ray is followed along the horizontal lines of the grid until it meets a wall.',
      'The same is done along the vertical lines.',
      'The nearer of the two points is the wall you see.',
      'The distance decides how tall the wall is drawn. Near walls are tall, far walls are short.',
    ] },
    'The steps between two lines are always the same size, so the search is only additions. That idea is called DDA.',
  ]],
  ['The height of a wall, without the fisheye', [
    'The rays at the edge of the view travel further than the one in the middle, even to a flat wall. Drawn like that, the wall looks round. Multiplying by the cosine of the angle gives the straight distance back.',
    { file: 'Mandatory/rendering_3d/rendring_utils.c', code: String.raw`correct_lenght = player_infos->wall_hit->lenght
	* cos(player_infos->ray_rotation_angle - player_infos->rotation_angle);
wall_height = (CUB_SIZE / correct_lenght) * distance_projection;` },
    '`distance_projection` is how far the eye is from the screen: half the width of the window divided by the tangent of 30 degrees.',
  ]],
  ['Texture and side', [
    'The exact point where a ray hits the wall selects one column of the texture, which is then stretched to the height of the wall. North, south, east, and west have different textures, so you can tell which way you are looking.',
  ]],
  ['The map file', [
    'A `.cub` file names the four textures and the two colours, then draws the map with characters.',
    { file: 'Mandatory/maps/map1.cub', code: String.raw`NO  texture/mandatory/north_mandatory.xpm
SO  texture/mandatory/south_mandatory.xpm
WE  texture/mandatory/west_mandatory.xpm
EA  texture/mandatory/east_mandatory.xpm

C 0,0,0
F 173,216,230

11111111111111
1N000000000001
10000000000001
11111111111111`, note: 'shortened' },
    '`1` is a wall, `0` is floor, and `N`, `S`, `E`, or `W` is the player and the direction they look at first.',
  ]],
  ['Maps that cannot break it', [
    'The map is checked before the window opens. It needs exactly one player, only known characters, and walls all around every open cell, and a door must stand between two walls. A bad file gives a clear error.',
    { file: 'Mandatory/parsing/validate_map.c', code: String.raw`if (i == 0 || j == 0 || i == game->map_height - 1
	|| j == game->map_width - 1 || game->map[i - 1][j] == ' '
	|| game->map[i + 1][j] == ' ' || game->map[i][j - 1] == ' '
	|| game->map[i][j + 1] == ' ')
{
	error_map_close(game);
}` },
    'An open cell on the edge of the map, or beside an empty space, means that the player could walk out.',
  ]],
  ['Doors and movement', [
    'Doors are part of the map and open with the space key when you stand near one. Movement checks the cells around the player, so you slide along a wall instead of stopping at it or walking through it.',
    { table: [
      ['Key', 'What it does'],
      ['W A S D', 'Walk'],
      ['Left and right arrows, mouse', 'Look around'],
      ['Space', 'Open a door'],
      ['Esc', 'Close the game'],
    ] },
  ]],
];
