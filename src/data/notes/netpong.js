export const netpong = [
  ['My part', [
    'I was the tech lead and owned the backend: authentication, users and friends, chat, matchmaking, the game service, and the database entities. I also worked on the infrastructure.',
  ]],
  ['The game runs on the server', [
    'Clients send paddle movements, not results. The server advances every match on a 16 ms loop, decides collisions and scores, and sends the state to both players over Socket.io. A modified client cannot award itself a goal.',
    { file: 'backend_srcs/src/game/game.service.ts', code: String.raw`private handleGamesUpdate() {
    const now = Date.now();
    const deltaMs = Math.min(now - this.lastTickTime, 50);
    this.lastTickTime = now;

    for (const [gameId, game] of this.games) {
        if (game.status === GameStatusEnum.IN_PROGRESS) {
            if (game.isAiGame) {
                this.computeAiPaddle(game, deltaMs);
            }
            this.updateGamePhysics(game, deltaMs);
            if (this.broadcastCallback)
                this.broadcastCallback(gameId, game);
        }
    }
}` },
    'One timer serves all the matches. A timer in Node.js is never exact, so the loop measures how much time really passed and moves everything by that amount. The limit of 50 ms stops the ball from jumping through a paddle after a slow moment.',
  ]],
  ['Rules the client cannot break', [
    'The server keeps each paddle inside its own half and moves it toward the pointer at a limited speed. A client can ask for any position, and it still cannot teleport.',
    { file: 'backend_srcs/src/game/game.service.ts', code: String.raw`if (isLeft) {
    if (valX < paddleRadius) valX = paddleRadius;
    if (valX > 500 - paddleRadius) valX = 500 - paddleRadius;
} else {
    if (valX < 500 + paddleRadius) valX = 500 + paddleRadius;
    if (valX > 1000 - paddleRadius) valX = 1000 - paddleRadius;
}` },
  ]],
  ['When a player leaves', [
    'If someone disconnects before both players are ready, the match is cancelled and the other player goes straight back into the queue. If the match has already started, the player who stayed wins.',
  ]],
  ['Authentication', [
    'Players sign in with a password or through Google, GitHub, or 42. Refresh tokens rotate, and only a bcrypt hash is stored, so a copy of the database does not contain usable tokens.',
  ]],
  ['Around the game', [
    'The platform has a matchmaking queue with a ready check, direct messages and a global chat room, friends and blocking, experience points, match history, and a leaderboard. The backend also exposes health checks and Prometheus metrics.',
  ]],
];
