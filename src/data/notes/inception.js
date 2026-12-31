export const inception = [
  ['Three containers, one way in', [
    'Only Nginx has a public port, 443, and it accepts TLS 1.2 and 1.3. It passes PHP requests to WordPress on port 9000, and WordPress talks to MariaDB on port 3306. Both of those ports exist only on the private bridge network.',
    { table: [
      ['Container', 'Port', 'Job'],
      ['nginx', '443, public', 'TLS, static files, passes PHP on'],
      ['wordpress', '9000, private', 'PHP-FPM runs the WordPress code'],
      ['mariadb', '3306, private', 'The database'],
    ] },
  ]],
  ['Images from zero', [
    'The three images start from Debian Bullseye instead of the ready-made ones. Each Dockerfile installs one service, copies its configuration, and starts it in the foreground.',
    { file: 'srcs/requirements/mariadb/Dockerfile', code: String.raw`FROM debian:bullseye

RUN apt update && apt upgrade -y && \
    apt install -y mariadb-server gettext-base

RUN mkdir -p /run/mysqld/ && chown mysql:mysql /run/mysqld
RUN sed -i 's|bind-address            = 127.0.0.1|bind-address = 0.0.0.0|' \
    /etc/mysql/mariadb.conf.d/50-server.cnf

COPY ./conf/init.sql /init.sql
COPY ./tools/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 3306
ENTRYPOINT ["/entrypoint.sh"]
CMD ["mysqld", "--init-file=/tmp/init.sql"]` },
    'The `bind-address` line matters. MariaDB listens only to its own machine by default, and here WordPress is another machine.',
  ]],
  ['Entrypoint and process 1', [
    'The entrypoint fills in the names and passwords, then starts the service with `exec`.',
    { file: 'srcs/requirements/nginx/tools/entrypoint.sh', code: `#! /bin/bash
set -e

envsubst '\${DOMAIN_NAME}' < /default.conf > /etc/nginx/conf.d/default.conf

exec "$@"` },
    '`exec` replaces the script with Nginx, so Nginx becomes process 1 of the container. Docker sends its stop signal to process 1. Without `exec` the shell would get it, Nginx would not, and Docker would kill the container after ten seconds.',
  ]],
  ['How Nginx reaches PHP', [
    'Containers on the same Docker network find each other by name, so the address of PHP is simply `wordpress:9000`.',
    { file: 'srcs/requirements/nginx/conf/default.conf', code: String.raw`location ~ \.php$ {
    include fastcgi.conf;
    fastcgi_pass wordpress:9000;
    fastcgi_index index.php;
    fastcgi_param HTTPS on;
    fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
}` },
    'Nginx and WordPress share the volume with the website files. Nginx sends pictures and styles by itself, and only PHP goes further.',
  ]],
  ['The certificate', [
    'The certificate is self signed. The browser shows a warning, and that is normal for this project. One command makes it:',
    { code: String.raw`openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx_cert.key -out nginx_cert.crt \
  -subj "/C=MA/L=Casablanca/O=42/CN=login.42.fr"` },
  ]],
  ['Starting twice', [
    'The entrypoint scripts can run again safely. WordPress is copied into the volume only if it is not there yet, and `wp-config.php` is written once. Passwords and the domain name come from environment variables and are filled in when the container starts.',
  ]],
  ['Data that stays', [
    'The database and the website files live in two volumes on the host, so removing a container does not remove its data. A container that crashes is started again by its restart policy.',
    { file: 'srcs/docker-compose.yml', code: String.raw`volumes:
  mariadb:
    driver: local
    driver_opts:
      type: none
      device: /home/hdrahm/data/mariadb
      o: bind` },
    'Create that folder before the first start, because Docker does not make it for you with these options.',
  ]],
  ['When it does not work', [
    { table: [
      ['What you see', 'Where to look'],
      ['502 Bad Gateway', 'PHP-FPM listens on a socket file. It has to listen on port 9000'],
      ['Error establishing a database connection', 'The host has to be `mariadb`, and the user and password must be the same in both containers'],
      ['MariaDB refuses the connection', '`bind-address` is still 127.0.0.1'],
      ['A container stops at once', 'The service went to the background. Use `daemon off;` for Nginx and `-F` for PHP-FPM'],
      ['Old data after a change', 'The files are still in the folder on the host. Removing the volume does not empty it'],
    ] },
    'You can break it on purpose above: stop one container and see which part of the site is lost.',
  ]],
];
