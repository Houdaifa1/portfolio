// A section is a heading and its blocks. Text can hold `code` and [links](address).
export const webserv = [
  ['How a request travels', [
    { steps: [
      'The configuration file is read, and one listening socket is opened for every address and port in it.',
      '`epoll_wait` wakes the loop when a socket has something to say. If it is a listening socket, a new client is there and the server accepts it.',
      'The bytes of a client go into its own buffer. A request with a body is answered only when the whole body has arrived.',
      'The longest `location` that matches the path decides the folder, the allowed methods, and which scripts may run.',
      'The answer is a file, a list of a folder, the output of a script, or an error page. Then the connection is closed.',
    ] },
  ]],
  ['One loop', [
    'Every socket is nonblocking and registered with epoll. The loop takes up to 64 events at a time, accepts new clients, reads requests, and continues responses that are still being written. There is no thread per connection.',
    { file: 'srcs/multiplexing/EventLoop.cpp', code: String.raw`int n = epoll_wait(epoll_fd, events.data(), MAX_EVENTS, EPOLL_TIMEOUT_MS);

for (i = 0; i < n; i++)
{
    fd = events[i].data.fd;
    uint32_t ev = events[i].events;

    if (listening_fds.count(fd))
    {
        accept_client(fd);
        continue;
    }
    if (ev & (EPOLLERR | EPOLLHUP))
    {
        cleanup_connection(fd);
        continue;
    }
    if (ev & EPOLLIN)
        handle_client(fd);
    if (ev & EPOLLOUT)
        handle_write(fd);
}
check_timeouts();` },
    'The wait ends after one second even when nothing happens. That gives the loop a chance to look for clients that went quiet.',
  ]],
  ['Partial writes', [
    '`send()` may accept only part of a buffer. Webserv reads files in 8 KB blocks, keeps the bytes that were not sent, and waits for the socket to become writable again. A slow client does not hold up the others.',
    { file: 'srcs/multiplexing/EventLoop.cpp', code: String.raw`ssize_t sent = send(client_fd, buf, nread, 0);
if (sent > 0)
{
    conn.out_file_pos += sent;
    if (sent < nread)
    {
        conn.out_chunk.assign(buf + sent, nread - sent);
        conn.out_chunk_size = nread - sent;
        conn.out_offset = 0;
        rearm_epollout(epoll_fd, client_fd);
        return;
    }` },
    'In a test, 20 clients downloaded a 20 MB file slowly while others asked for the home page 500 times. All 500 got it, and half of them waited less than 5 milliseconds.',
  ]],
  ['Requests and status codes', [
    'The server supports GET, POST, and DELETE, chunked request bodies, uploads, directory listings, redirects, and custom error pages. A client that goes quiet for 11 seconds receives a 408 response and is disconnected.',
    { table: [
      ['Code', 'When Webserv sends it'],
      ['200', 'A file, a folder listing, or the output of a script'],
      ['201', 'An upload was saved'],
      ['400', 'The request line or a header is broken'],
      ['403', 'The file cannot be read, or the folder has no listing'],
      ['404', 'Nothing is at that path'],
      ['405', 'The method is not in `allowed_methods`'],
      ['408', 'The client or a script took too long'],
      ['411', 'A POST came without `Content-Length`'],
      ['413', 'The body is larger than `client_max_body_size`'],
      ['500', 'A script failed'],
    ] },
  ]],
  ['The configuration file', [
    'The format follows nginx. Each `location` has its own folder, methods, and rules, so uploads can be allowed in one place and refused everywhere else.',
    { code: String.raw`server {
    listen 127.0.0.1:8080;
    client_max_body_size 10M;
    root /www;
    error_page 404 /404.html;

    location / {
        allowed_methods GET POST DELETE;
        root /www;
        index index.html;
        autoindex on;
    }

    location /cgi/ {
        allowed_methods GET POST;
        root /www/cgi;
        cgi_path /usr/bin/python3 /bin/bash;
    }
}` },
  ]],
  ['CGI', [
    'Python, PHP, and shell scripts run in a child process connected through pipes. A script that runs too long is killed instead of being left behind.',
    'The waiting happens in a helper process, so the event loop goes back to its clients at once. The helper starts the script with `execve`, gives it the body of a POST, and stops it after 10 seconds.',
    { file: 'srcs/cgi/cgihandler.cpp', code: String.raw`while ((wait_result = waitpid(pid, &status, WNOHANG)) == 0) {
    time_t current_time = std::time(NULL);
    if (current_time - start_time > TIMEOUT_SECONDS) {
        kill(pid, SIGKILL);
        waitpid(pid, NULL, 0);
        close(pipe_out[0]);
        error_msg.generate_error_response(408);
        std::exit(1);
    }` },
  ]],
  ['Run it', [
    'Webserv needs Linux, because epoll is a Linux call. It is C++98 and has nothing to install.',
    { code: String.raw`git clone https://github.com/Houdaifa1/webserv
cd webserv
make
./webserv config/default.conf

curl -i http://localhost:8080/` },
  ]],
];
