export const philosophers = [
  ['The problem', [
    'Each philosopher needs two forks to eat and shares both with a neighbour. If everyone takes the left fork first, they all wait for the right one and the program hangs forever.',
    { code: './philo 5 800 200 200 7' },
    { table: [
      ['Number', 'What it means'],
      ['5', 'Philosophers, and also forks'],
      ['800', 'Milliseconds without a meal before one dies'],
      ['200', 'Milliseconds to eat'],
      ['200', 'Milliseconds to sleep'],
      ['7', 'Optional: stop when everyone has eaten this many times'],
    ] },
  ]],
  ['No deadlock', [
    'Odd philosophers take the left fork first and even ones take the right, so the circle of waiting can never close. They also eat in turns, which gives every philosopher a regular chance to reach both forks.',
    { file: 'philo/table_utils.c', code: String.raw`if (philos->philo_id % 2 != 0)
	pthread_mutex_lock(philos->left_fork);
else
	pthread_mutex_lock(philos->right_fork);` },
    'Philosophers 1 and 2 share a fork, and it is the first one that both reach for. One of them gets it. The other one waits with empty hands, so nobody is blocked by a fork that is not being used.',
  ]],
  ['The monitor', [
    'A monitor thread checks the time since each last meal. It takes the lock of that philosopher first, because a meal can start at the same moment. A shared stop flag, also behind a mutex, ends the simulation in every thread.',
    { file: 'philo/monitor_utils.c', code: String.raw`if (time_now - philos[i].last_meal > philos->time_to_die)
{
	printf("%ld       %d     died\n", time_now, i + 1);
	pthread_mutex_lock(philos[i].stop_mutex);
	philos->philo_dead = 1;
	philos->shared->stop_flag = 1;
	pthread_mutex_unlock(philos[i].stop_mutex);` },
  ]],
  ['No data race', [
    'Everything that two threads touch has its own mutex.',
    { table: [
      ['Mutex', 'What it protects'],
      ['One per fork', 'The fork itself. Only one philosopher can hold it'],
      ['One per philosopher', 'The time of the last meal and the number of meals'],
      ['One for all', 'The flag that stops the simulation'],
    ] },
    'The compiler can check this. ThreadSanitizer reports every read and write that is not protected, and it finds none here.',
    { code: String.raw`cc -g -fsanitize=thread *.c -o philo
./philo 5 800 200 200 3` },
  ]],
  ['Tests to try', [
    { table: [
      ['Run', 'The right result'],
      ['`1 800 200 200`', 'One fork only, so the philosopher dies at 800'],
      ['`5 800 200 200`', 'Nobody dies'],
      ['`5 800 200 200 7`', 'It stops when everyone has eaten 7 times'],
      ['`4 410 200 200`', 'Nobody dies, with 10 milliseconds to spare'],
      ['`4 310 200 100`', 'One dies at 310'],
    ] },
    'Write the first four numbers in the demo above and press Run.',
  ]],
  ['The limits of time', [
    'A long sleep is cut into steps of 10 milliseconds, so a thread notices quickly when the simulation has ended. The steps have a price. `usleep` never wakes early, only a little late, and the delays add up: twenty steps of 10 took between 206 and 230 milliseconds in tests.',
    'With a limit of 410 that is already too much. Reading the clock in the loop, and stopping when the time is really over, removes the error.',
  ]],
];
