export const minishell = [
  ['From a line to a program', [
    { steps: [
      '`readline` gives the line, and the line goes into the history.',
      'The syntax is checked. A mistake stops here, and nothing runs.',
      'The line is split at each pipe that is not inside quotes. Every part becomes a node with its arguments and its redirections.',
      'Variables are replaced by their values, and the quotes are removed.',
      'Heredocs are read, files are opened, and the commands start.',
    ] },
  ]],
  ['Quotes and variables', [
    { table: [
      ['You type', 'You get'],
      ['`echo "$USER"`', 'sara'],
      ["`echo '$USER'`", '$USER'],
      ['`echo "$USER"\'$USER\'`', 'sara$USER'],
      ['`echo $?`', 'The exit code of the last command'],
    ] },
    'Unclosed quotes, a pipe with nothing after it, and a redirection without a file are syntax errors with the exit code 2.',
  ]],
  ['Pipelines', [
    'Each command gets its own child process. The parent opens a pipe, the child connects it to standard input and output with `dup2`, and the parent closes its own copies so that readers see the end of the data.',
    { file: 'execution/exec_with_pipes.c', code: String.raw`while (temp)
{
	if (temp->next != NULL)
	{
		if (pipe(fd) == -1)
		{
			perror("Error creating pipe");
			exit(1);
		}
		quots->fdout = fd[1];
	}
	else
		quots->fdout = 1;
	pid = create_pipes(temp, envp, quots, hold_vars);
	close_fds(quots->fdin, quots->fdout);
	quots->fdin = fd[0];
	temp = temp->next;
}
get_last_child_exit_code(pid);` },
    'If `cat | ls` hangs in your shell, look for a pipe end that is still open. A reader waits as long as one writer exists, even when that writer is the shell itself.',
  ]],
  ['Heredocs', [
    'A child process reads the lines of a heredoc, expands the variables, and writes them to a temporary file. The file then becomes a normal input redirection. Pressing Ctrl+C stops only that child, and the temporary files are removed.',
    'With quotes around the last word, as in `<< \'END\'`, the variables are left as they are.',
  ]],
  ['Signals', [
    { table: [
      ['Key', 'At the prompt', 'While a program runs'],
      ['Ctrl+C', 'A new prompt', 'The program stops, exit code 130'],
      ['Ctrl+\\', 'Nothing', 'The program quits, exit code 131'],
      ['Ctrl+D', 'The shell closes', 'The input of the program ends'],
    ] },
    'The shell ignores the signals while it waits. The child sets them back to normal before `execve`, so only the program reacts.',
  ]],
  ['Exit codes', [
    'They are the same as in bash. In a pipeline the last command decides, so `false | true` gives 0.',
    { table: [
      ['Code', 'Meaning'],
      ['0', 'It worked'],
      ['1', 'It failed, for example `cd` to a folder that does not exist'],
      ['2', 'Syntax error'],
      ['126', 'It is a folder, not a program'],
      ['127', 'The command was not found'],
      ['128 + n', 'A signal ended it. Ctrl+C is signal 2, so 130'],
    ] },
  ]],
  ['Why some commands are built in', [
    '`echo`, `cd`, `pwd`, `export`, `unset`, `env`, and `exit` are part of the shell. `cd` has to be: a child process can only change its own folder, and that change is lost when the child ends. The same is true for `export` and `unset`.',
  ]],
];
