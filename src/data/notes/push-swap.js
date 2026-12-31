export const pushSwap = [
  ['The eleven moves', [
    'All the numbers start in stack A, and stack B is empty. A program may use only these moves. It prints the ones it used, and fewer moves is a better score.',
    { table: [
      ['Move', 'What it does'],
      ['`sa` `sb` `ss`', 'Swap the top two numbers of A, of B, or of both'],
      ['`pa` `pb`', 'Push the top number to A, or to B'],
      ['`ra` `rb` `rr`', 'Turn A, B, or both up. The top number goes to the bottom'],
      ['`rra` `rrb` `rrr`', 'Turn A, B, or both down. The bottom number comes to the top'],
    ] },
  ]],
  ['The algorithm: the cheapest number goes first', [
    { steps: [
      'Two numbers go to B to begin with.',
      'For every number left in A, the program finds its place in B: under the next bigger number and on top of the next smaller one.',
      'It counts the turns that both stacks need until the number and its place are on top.',
      'The number with the lowest count is pushed, and everything is counted again.',
      'When A is empty, the largest number of B is brought to the top and all of them are pushed back in order.',
    ] },
    'B stays in descending order the whole time, only turned around. Many students call this the Turk algorithm.',
  ]],
  ['Turning the short way', [
    'A stack can turn in two directions. If a number is in the lower half, it is cheaper to bring it up from the bottom. The program counts both ways and remembers which one it used.',
    { file: 'sorting.c', code: String.raw`if (index_a > (infos->count_a / 2) + 1)
{
	index_a = infos->count_a - index_a + 2;
	infos->check_a = 1;
}
if (index_b > (infos->count_b / 2) + 1)
{
	index_b = infos->count_b - index_b + 2;
	infos->check_b = 1;
}` },
  ]],
  ['How many moves it needs', [
    'These are counts from the C program. For three and five numbers, every possible order was tried. The longer lists were random.',
    { table: [
      ['Numbers', 'Lists', 'Average', 'Most'],
      ['3', '6', '1.2', '2'],
      ['5', '120', '9.2', '12'],
      ['100', '1,000', '654', '730'],
      ['500', '150', '6,016', '6,337'],
    ] },
    'The program turns one stack at a time and never uses `rr` or `rrr`. Turning both together when they go the same way is the next thing that would save moves, most of all with 500 numbers.',
  ]],
  ['Check your own push_swap', [
    'Count the moves first. Then give them to the checker that comes with the project, which plays them and prints `OK` when A is sorted and B is empty.',
    { code: String.raw`ARG="42 -7 19 3 100"
./push_swap $ARG | wc -l
./push_swap $ARG | ./checker_linux $ARG` },
    'To see why a list goes wrong, write it in the visualizer above and watch the moves one by one.',
  ]],
  ['Small stacks and bad input', [
    'Two to five numbers have their own short solutions. A list that is already sorted prints nothing. Letters, repeated numbers, and values that do not fit in an int are refused before anything is sorted.',
  ]],
];
