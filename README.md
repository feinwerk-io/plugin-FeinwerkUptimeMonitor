# Feinwerk Uptime Monitor

## Description

**Know whether your Matomo, its tracker and your websites are reachable: uptime, response times, outages and
certificate expiry, right in Matomo.**

When Matomo, its tracker or the tracking path on a website breaks, data gets lost without a sound, and you notice it
days later as a hole in your reports. Feinwerk Uptime Monitor checks Matomo itself and every tracked website from your
Matomo server and shows the result where you already look: in Matomo.

- **Matomo itself:** the Matomo interface, the tracker endpoint `matomo.php` and the JavaScript tracker `matomo.js`.
  Each check also looks at the content, so an error page that answers "200 OK" still counts as an outage.
- **Your websites:** the main address of every website, more addresses if you want, the published Tag Manager
  containers (and whether the live version is the one Matomo published) and a tracking proxy.
- **Tracker response time:** how long Matomo needs for real tracking requests, measured on a small sample of the
  requests themselves, with no test visits; plus the response time of the tracker endpoint.
- **Certificates:** the expiry date of every TLS certificate, with a warning 14 days before (you choose the days).
- **Honest numbers:** time without any check counts as "not measured", never as reachable. Uptime is shown together
  with how much of the period was measured. An address the Matomo server cannot reach itself (a firewall, a private
  address) shows as "not checkable from this server", not as an outage.
- **Renamed trackers and tracking proxies:** once a day the plugin reads your website's tracking code. A tracking
  proxy on the website's own address is adopted by itself (it counts as an outage only after it once answered); a
  renamed tracker is shown to super users as a suggestion. Every address can be changed by hand.
- **Dashboard widgets:** "Uptime: Matomo" and "Uptime: Website".
- **No test visits, no visitor data:** the checks never record a visit, and nothing leaves your server except the
  requests to your own addresses and, if you give one, a feedback vote.
- **Light and dark mode, in English, German, French, Spanish and Italian.**

**Works with Feinwerk Sentinel (free):** alerts by e-mail, Slack or Teams when Matomo or a website is down, a
certificate expires or the tracker is slow.

**Get started:** open **Visitors > Uptime** as an admin of the website: the first check runs by itself, and the results
appear as they come in. After that the checks run hourly; for checks every minute, add the cron line shown under
**Administration > Diagnostic > Uptime Monitor**.

**More Plugins for Matomo by Feinwerk:** install [Feinwerk Connector](https://plugins.matomo.org/FeinwerkMarketplaceConnector)
from the Matomo Marketplace to discover, install and update all Feinwerk plugins, free and paid, right in your Matomo.
Documentation: [plugins.feinwerk.io](https://plugins.feinwerk.io/en/plugins/FeinwerkUptimeMonitor).

## Requirements

- Matomo 5.12 or later (Matomo 5 and Matomo 6), PHP 8.1 or later
- Versions: one version 5.x of this plugin for Matomo 5 and Matomo 6
- PHP's curl extension is recommended (Matomo uses it as well), not required: without it, or where php.ini disables
  both `curl_exec` and `curl_multi_exec`, the checks go out through PHP's own network functions, one after the other
  (HTTPS addresses then need PHP's openssl extension). Matomo's own cron job (`core:archive`) or browser-triggered
  archiving runs the hourly checks.

## Installation

With one click through the Feinwerk connector (**Administration > Feinwerk Plugins > Discover**) or as a ZIP
file, see [Installing plugins](https://plugins.feinwerk.io/en/docs/installing-plugins). To install the ZIP
by hand, copy the folder to `plugins/FeinwerkUptimeMonitor` and activate it under
**Administration > Plugins > Manage Plugins** or on the command line:

```
./console plugin:activate FeinwerkUptimeMonitor
```

## Usage

- **Visitors > Uptime** (everyone who may view the website; anonymous visitors of a public dashboard see only the
  website's part), from top to bottom:
  - **The answer line:** whether Matomo and the website are reachable and when they were last checked, or which part has
    been unreachable since when and why. The line is red as soon as one address is not reachable; it is amber only while
    nothing but the Matomo server fails to reach an address that can be reached from outside. On a past day it speaks
    of that day first (no outage, or how many outages, how long and where; outages of several addresses at the same time
    count once, and an outage across midnight counts on each day only with its own part) and then names the current state
    in one muted line. When something is not reachable right now, that line comes first and in full, with since when and why, and
    the day follows. Below it are the key figures: the tracker's processing time and the soonest certificate expiry
    (with its host when that host has all of them). The processing time has the warning colour when the last hour's median
    is above the setting "Slow tracker from (ms)" and rests on at least 20 measured requests, the least that Sentinel's
    check "Slow tracker" needs to take the processing time too. The note under it then names the limit; for super users
    the limit is a link to that setting.
  - **The hour strips,** one for Matomo and one for the website: every hour of the day (every day of longer periods) as
    reachable, partly reachable, not reachable or not measured, with the uptime at its end (and the measured share when
    less than 95 % of the time since the first check was measured). One line under the time axis says how the uptimes
    were measured: since when, in the period in which the checks began, and where they run hourly how many there were
    ("Measured since 4:18 AM, 5 checks, about one per hour."), since each stands for its whole hour. A strip that began
    later than the others says since when itself. A period without any measurement is one line, and before the first
    measurement it links the day the measurements start ("Nov 21: not measured. Measurements start on Nov 23").
    A click on a day of a longer period opens that day, and Enter does the same from the keyboard; on a touch screen a
    tap shows the day's values with a link to it. The page changes without loading anew and keeps a chosen segment; in
    a week, month or year the start of each outage in the list leads to its day as well. Hourly values are kept for 90 days: an older day is shown as a whole
    (its UTC day).
  - **The tracker's processing time** under the strips, in the same columns (users who may see Matomo's own part): one
    bar per hour, or per day of longer periods, as high as the median of the tracking requests measured in it, a thin
    line that 95 % of them stayed below, the highest median in milliseconds above its bar and at the row's end the
    median of the hours or days shown. When the tracker was slow in the period shown, a line in the warning colour under
    that median says for how many hours ("12 hours above 1,000 ms"), in longer periods too; with days older than 90
    days, whose hourly values are gone, or with a day slow by its median alone (few requests per hour), it counts the
    days. A dashed line across the bars then marks the limit, solid over
    the slow hours or days; in a year a small mark under the row shows each slow day. An hour
    or day counts when its median is above the setting "Slow tracker from (ms)" and at least 20 tracking requests were
    measured in it; past hours and days are judged by the current value of the setting. Point at or tap a bar, or move
    to it with the arrow keys, for its time span, median, 95 % value, maximum, number of requests and, for a day, its
    slow hours. A bar far above the others continues above a small gap instead
    of flattening them; when more than a quarter of the hours or days shown are that slow (more than half while fewer than
    eight are shown), the bars show how slow. The time axis
    under the row (on a page without the row, under the last strip) names the hours, days or months between its two
    ends, on phones every second of them. Days are UTC days. The single tracking requests measured are kept for two days; the days before
    the update to version 5.6.0, except the last ones before it, have an approximation from their hours instead, and so
    has a day that began more than two days before the first check run ever. Without tracking requests in the period the
    row shows the response times of the tracker endpoint's checks and says so.
  - **The addresses** in one table: Matomo's addresses together with the website's Tag Manager containers (Matomo serves
    their files, so they count in Matomo's uptime), the website's addresses and its tracking proxy (on phones and in
    narrow dashboard columns a list). On a past day the dots of the addresses follow that day's uptime and the Response
    column is left out.
  - **The outages** of the chosen period (on phones and in narrow dashboard columns a list as well): outages of several
    addresses of Matomo, or of the website, at the same time are one row naming them, and on a past day or a longer
    period each row's duration is its part inside it, with the whole length when that is longer ("30 min of 1 h").
  - **What was checked from outside** stays on its days when those checks stop: their strip then says until when ("from
    outside until 6:09 PM", or "from outside, Dec 23 to 25" when they began in the same period), and an outage from
    outside that was open at that time is listed with the time known until then ("at least 19 min", "from outside until
    6:09 PM, still open then"). From then on the current state comes from the Matomo server alone. The same holds for a
    single address whose checks from outside end while it is down. For a period that was checked from outside before
    they stopped, the dashboard widgets show both uptimes, each with where it was measured from, and in the list of the
    website's addresses both where they differ.

  Times follow the website's timezone. Admins of the website change the check targets with **Edit check targets** and
  check at once with **Check now** (once a minute). For super users it checks Matomo's own addresses too. "checked 4
  minutes ago" beside a headline is the time of the check that headline comes from; when it speaks of several addresses, of
  the one checked longest ago.
  In **Edit check targets** the button **Save and check** saves every address typed there and closes the panel. **Add** and
  Enter in a field save one address alone and keep the panel open, so you can add several in a row.
- **Dashboard widgets:** add "Uptime: Matomo" and "Uptime: Website" from the category **Uptime**. They show the state
  first, then one row per value (the uptime, for Matomo the tracker's processing time, the certificate) and, when
  something is down, only what failed, with a link to the uptime page. The certificate is the one that runs out first;
  where the addresses have different ones, or some have none, the row names its address. For a day or period before the
  measurements began they say "not measured".
- **Administration > Diagnostic > Uptime Monitor** (super users): all websites in one list (on phones one block per
  website), Matomo first, the soonest certificate in the warning or critical colour as on the uptime page, and checks
  and alerts as status rows: whether a system cron runs the checks (else the cron line to copy) and whether alerts go
  out through Feinwerk Sentinel. Under the status stands how many addresses have a hint (see "Websites that work only in
  part"), with a link to the page that names them (`hints` of `getSitesOverview`). Websites that cannot be checked from the Matomo server are summed up in one line
  below the list; "Show" brings them back into it.
  "Checks and alerts" below the list says how often the addresses are checked and who sends alerts. Without a cron it names
  the line to set one up. With Uptime Monitor Pro it begins with what needs action, such as alerts that reach nobody, checks
  from outside that have stopped or alerts from Feinwerk Sentinel that can come late; the checks from the Matomo server take
  one line, the last one while nothing is wrong with them, and "Set up a cron" opens the line for it.

### How often it checks

Without a cron of its own the checks run with Matomo's scheduled tasks, at most once an hour. For checks every minute
add this line to the cron of the Matomo server, as the user that runs Matomo's other cron jobs:

```
* * * * * php /path/to/matomo/console feinwerkuptimemonitor:check
```

The hourly task then pauses by itself. Every run has a time budget (60 seconds by default, `run_budget_seconds`)
and checks the addresses it could not reach in time first the next time. With browser-triggered archiving (Matomo's
default without its own cron), Matomo may run its hourly tasks inside a visitor's tracking request, so the hourly
run then spends at most 15 seconds on checking addresses (summing up the results and deleting old ones come on top:
a few seconds on a busy instance after a pause of several days, longer on a very busy one). On instances with many
websites the 15 seconds cover only part of the addresses per hour; the others then show "no recent check". Use the
cron line above there.

While no cron runs the checks more often than hourly, **Visitors > Uptime** shows super users a short line under the
answer with a link to the cron line, and Matomo's **System Check** (Administration > Diagnostic > System Check) lists
the cron line as information.

### What is checked, and when it counts as reachable

| Target | Default address | Reachable when |
|---|---|---|
| Interface | Matomo's login page, `index.php?module=Login` (`index.php` with a single sign-on login plugin) | Matomo's login page answers (an SSO login host can be set) |
| Tracker endpoint | `matomo.php` (no parameters, so no visit is recorded) | Matomo's own answer for this address arrives |
| JavaScript tracker | `matomo.js` | the file is Matomo's tracker |
| Website | the website's main address | it answers with a success status |
| Tag Manager container | each published web container | it is the file of the live version (the check reads the first 4 MB: a larger file that ends before its version can be read shows as not checkable, not as an outage) |
| Tracking proxy | found on the website or set by hand | it delivers Matomo's tracker, or Matomo's own answer when the web server forwards the path to Matomo (a PHP proxy that cannot reach Matomo answers "200" with an error text: that counts as an outage) |

### Settings (super users)

Under **Administration > System > General settings > Feinwerk Uptime Monitor**:

- **Tracker address:** only if tracking runs on another address than Matomo, for example a separate tracking host.
- **Login host for single sign-on:** only if Matomo sends visitors who are not logged in to another host. When the check
  of Matomo's interface ends on another host, Visitors > Uptime (right under its headline, on every date) and the admin
  page name it to super users and ask whether it is Matomo's login: one click saves it here and checks the interface at
  once. When you enter it here yourself, both pages say that the next check uses it, with a button that checks at once.
  If the interface seemed to be down only because this setting was missing (every failed check of that outage
  ended on this host), "Count as reachable" counts that time as reachable. It asks first and names how long and from when
  to when, because there is no way back; the outage then stays in the list as a muted row that says so. Visitors > Uptime
  offers it to super users in the outage's row, on every date that shows the outage, for 24 hours after the check that
  ended it, or until a second such outage ends, which takes its place: also when the host was typed in here or is fixed
  in `config/config.ini.php`. As long as it is offered, a line under the headline says from when to when the interface
  counted as not reachable, and leads to that row (when it is today's only earlier outage, the line "Earlier today" tells
  it instead). The admin page has no list of outages: there a line above the websites says so and has the button itself.
  It is not offered in dashboard widgets, nor while Uptime Monitor Pro checks from outside.
  The host is never saved by itself: a foreign page can answer there too, for example when a domain has expired. While
  the interface counts as reachable through this host, both screens name it to super users.
- **Allow private addresses:** off by default, so that nobody can use the checks to look into your internal network.
  **When it is on, the admins of every website can have the Matomo server request addresses in your internal
  network**, so switch it on only for a Matomo or websites in an intranet. Link-local and cloud metadata addresses stay
  blocked, and addresses of websites never point to the Matomo server itself (`127.0.0.1`) unless you also set
  `allowLoopbackForWebsites = 1` in `[FeinwerkUptimeMonitor]` (config file only, off by default, for websites hosted on
  the Matomo server). **That switch lets the admins of every website send requests to services on the Matomo server
  itself**: set it only when you trust every website admin.
- **Slow tracker from (ms)** (default 1000) and **Certificate warning (days before expiry)** (default 14).

Each setting can also be set in `config/config.ini.php` (Matomo's own mechanism), for example:

```
[FeinwerkUptimeMonitor]
allowPrivate = 1
```

### Options in config.ini.php

```
[FeinwerkUptimeMonitor]
run_budget_seconds = 60        ; time budget of one check run
tracker_timing_sample = 100    ; measure 1 in this many tracking requests; 0 switches the measurement off
```

Certificates are verified like Matomo's own requests: with the file in `[General] custom_cacert_pem` when it is set
(for example behind a proxy that inspects TLS), otherwise with the CA file that comes with Matomo, so the checks also
work on servers whose own trust store is missing or outdated. When Matomo's file does not contain the CA that issued a
certificate, or the certificate is self-signed, the check tries once more with the server's own trust store, so an
internal CA or a self-signed certificate installed only there keeps working; the response time is then that of the
second try. Expired, not yet valid and revoked certificates, and certificates for another host name, are reported as
TLS errors, whichever trust store is used (unless another IP address of the host works, see "Websites that work only in
part"). Certificates and host names are always verified, on the second try too.

### Matomo's internet features

When Matomo's internet features are switched off (`enable_internet_features = 0` in `[General]`), the plugin sends no
checks at all: no DNS lookups, no requests, no certificate checks. Every address then reads "not checkable" with the
note `internet_off`, and Visitors > Uptime and the admin page name the setting (to super users; everyone else reads
that the checks are switched off). To check your addresses anyway, for
example in an intranet, add this to `config/config.ini.php` (config file only; when the file has a
`[FeinwerkUptimeMonitor]` section already, add only the second line to it, since a second section of the same name
replaces the first):

```
[FeinwerkUptimeMonitor]
checkWithInternetFeaturesOff = 1
```

### Checks through Matomo's proxy

When Matomo sends its requests through a proxy (section `[proxy]` in `config/config.ini.php`), the checks use it too,
except for local addresses and the hosts listed in `exclude`. The Matomo server first looks up each address itself and
applies the same address rules as without a proxy; the proxy then only gets a tunnel (CONNECT) to that checked address
and port, for http addresses too, never a name to look up on its own. So the proxy must allow tunnels to the ports that
are checked (usually 80 and 443), and the Matomo server must be able to look up the names itself. An address it cannot
look up reads "not checkable" (address not found, DNS), a tunnel the proxy refuses reads "not checkable" with the cause
"proxy error"; neither counts as an outage. So through a proxy a website that cannot be reached reads "not checkable"
(proxy error), not as an outage, and a proxy that refuses tunnels to port 80 (the default of some proxies, for example
Squid) makes every http address "not checkable": allow port 80 for tunnels there, or store the websites' https
addresses.

### Addresses with special characters, and Matomo behind a proxy

Website addresses with umlauts are checked under their ASCII name (punycode), and exactly that name is requested.
Without PHP's intl extension only Latin letters with common accents are converted; other characters (other scripts,
full-width letters) then read "not checkable" with the note `needs_intl`.

When Matomo's address is stored with http and the web server redirects it to https (Matomo behind a proxy that
handles https), the tracker endpoint, the JavaScript tracker and the containers follow that one redirect (note
`https_redirect`), and the admin page suggests `assume_secure_protocol = 1` in `[General]`.

The tracker's response time is measured on a sample of real tracking requests: one in 100 by default, with one small
database write per sampled request. Requests Matomo refuses or that fail (an unknown website, a wrong token, a database error) are not measured, and a
bulk request counts as one, marked as bulk. With a smaller number in `tracker_timing_sample` more requests are measured, and a
week, month or year that contains today reads all of today's once after each check run (260,000 of them take about 0.3
seconds; later views reuse the result): on a busy instance keep 100 or more. While the plugin QueuedTracking queues the requests (its queue switched on) nothing is
measured, as they are processed later from the queue; Visitors > Uptime says so.

### Websites that work only in part

Two findings are hints under the address, not outages:

- **One IP address does not work.** A host can have several IP addresses, often one for IPv4 and one for IPv6. When the
  one the check reaches has a certificate error, or takes the connection and then gives no usable answer, the check
  tries another one. If that works, the address counts as up. Once two checks in a row found such an address, a hint
  names IPv4 or IPv6 (notes `ipv4_tls`, `ipv4_connect`, `ipv6_tls`, `ipv6_connect`). This holds for Matomo's own addresses
  too. Visitors whose device uses the broken address still do not reach the page, and their visits are not tracked when
  it is Matomo's tracker: so do correct the DNS record or the server.
  What the check cannot tell: an address that takes no connection at all is skipped without a hint (servers without
  IPv6 could not tell it from their own missing IPv6); one that accepts the request and then stays silent uses up the
  check's 10 seconds and counts as an outage; an error page from one of the addresses is the website's answer. A broken
  IP address of another host that a redirect leads to is not named. When the DNS answers name several addresses in
  changing order, the check does not meet the broken one every time, so the hint can come and go. Through Matomo's
  proxy only one IP address is checked.
- **Only https works.** The website's URL in Matomo starts with http, answers there with an error such as 404, and works
  with https on the same host: it counts as up with the hint to change the URL to https (note `https_only`). For an
  address set by hand the link opens the check targets with the https address filled in, also from the website widget;
  a changed or added address is checked at once. Its
  certificate is checked too.

These hints, and the reason the check itself found why an address cannot be checked (for example a Tag Manager container
too large to read), show only to users with admin access to the website; for Matomo's own addresses only to super users.
Users with view access and anonymous viewers of a public website see the address's state without them. The messages of
Feinwerk Sentinel's check U05 (an IP address of the website does not work) follow the same rule from Feinwerk Sentinel
5.8.0 on; an older Sentinel shows them to everyone with view access to the website.

### Alerts through Feinwerk Sentinel

With Feinwerk Sentinel 5.0.0 or newer installed, five checks appear in its settings (an older Sentinel gets none, and
the admin page asks for its update):

- **U01 Matomo not reachable** (Matomo itself),
- **U02 Website not reachable** (website, container or tracking proxy, per website),
- **U03 Certificate expires** (warning from your setting, critical 3 days before),
- **U04 Slow tracker** (the median of the last hour is above your setting: the processing time of tracking requests when at
  least 20 were measured in that hour, otherwise the response time of the tracker endpoint),
- **U05 One IP address does not work** (Matomo or a website can be reached, but not on each of its IP addresses; a note
  in Sentinel, never an alert; each open note takes 5 points off the website's health score, and the check can be
  switched off per website).

Sentinel sends them by e-mail, Slack or Teams. Without your own cron the checks run at most hourly, with Matomo's
scheduled tasks, and so does Sentinel: when those run every hour, an alert can come up to two hours after an outage
began; with the cron line above, up to one hour.

- Alarms about Matomo itself go to the super users chosen in Sentinel's settings (from Sentinel 5.4.0 on its own page,
  tab "Whole instance", linked on the admin page), its e-mail addresses for the instance
  and its instance webhook. If none of these is set, they reach nobody.
- While Uptime Monitor Pro checks from outside and sends alerts, U01 and U02 leave the addresses it checks to it, so an
  outage is announced once. That counts for each address, as long as its latest result from outside says up or down and is
  at most two and a quarter hours old. When only the Matomo server cannot reach such an address, nobody is alerted;
  Visitors > Uptime shows it. For every other address, as far as the Matomo server can check it, Sentinel alerts as without
  Pro: one that cannot be checked from outside, one that is switched off in Pro and one beyond the number of addresses Pro
  checks. A new address can be announced by both in its first hour, until its first result from outside.
- A pause of the alerts in Pro holds back only Pro's alerts. For the addresses Pro does not check, Sentinel goes on
  alerting. For planned work on a website, pause the alarms of that website in Sentinel too; for work on Matomo itself or its
  server, use "Pause all alarms" on the tab "Whole instance" of Sentinel's page (from Sentinel 5.9.0 on). An older Sentinel
  cannot pause its alarms about Matomo itself.
- An alarm that Sentinel has open for an address when Pro begins to check it stays open until the address can be reached
  again from the Matomo server and from outside. When that server can no longer check the address, the alarm ends without
  an all-clear as soon as the address is up from outside.
- When Sentinel reports no visits or a drop in visits for a website that is down, the alarm says so.
- A completely stopped Matomo cannot report itself; those hours show as not measured.

## API

Every function of the screens is an API method. idSite 0 stands for Matomo itself; with idSite 0, `getUptime`,
`getResponseTimes`, `getIncidents` and `getTimeline` take `timezoneOf=<idSite>` to follow that website's day instead of UTC. Times are ISO 8601 in UTC,
response times in milliseconds. Wrong input is answered with HTTP 400 and a message naming the parameter and the
allowed values. Over HTTP Matomo cuts every plain list at 100 rows without saying so, unless the request names
`filter_limit`: send `filter_limit=-1` (all rows) to `getUptime`, `getResponseTimes`, `getIncidents`, `getCertificates`,
`getSitesOverview` and `getExternalSources`, or the days of a year, more than 100 websites or more than 100 outages come
in part (`getIncidents` also has its own `limit`, default 100, at most 1000). Each outage of `getIncidents` names its
part inside the requested period (`startInPeriod`, `durationInPeriodSeconds`): add those up for a period's downtime, not
`durationSeconds`. `getTimeline` names the first measured hour of its addresses at any time (`firstMeasured`, null when nothing was ever measured), when their measuring began where that is
inside the period (`measuredSince`, else null: the time before it was not missed), and in each cell how many
checks it stands for (`checks`): an hourly check counts for its whole hour in `measuredSeconds`, so few checks can cover
100 % of the time. Each row of `getSitesOverview` names the level of its soonest certificate (`certificateLevel`: ok, warning, critical or expired).
`getStatus` says for each address whether the Matomo server never checks it (`serverRefuses`, for example a private
address while private addresses are not allowed in the settings): such an address is not checkable from the moment it
is set. The `note` of a state (what to correct at an address, or why it cannot be checked) goes only to users with
admin access to the website, for Matomo's own addresses (`idSite=0`, and Tag Manager containers on Matomo's address,
except the note that a container is too large) only to super users; everyone else reads `null`, in `getStatus` and
`checkNow`. `error` and `httpStatus` stay for everyone. `getTargets` with `idSite=0` names for super users what a reset of one of Matomo's own
addresses (`deleteTarget`) checks from the next run on (`resetUrl`) and where it comes from (`resetFrom`: `setting` for
the setting "Tracker address", `matomo` for Matomo's own address). For `idSite=0` the `processing` of `getStatus` names the last hour's processing time of tracking requests together with the
setting "Slow tracker from (ms)" (`limitMs`) and whether the screens show it in the warning colour (`slow`: the median
above the limit, from 20 measured requests on). For super users it also names the PHP functions the latest check run did not find (`disabledPhpFunctions`, for
example `curl_exec` on a server whose php.ini lists it under `disable_functions`): until they are allowed again, the
addresses with the note `php_disabled` cannot be checked. `transport` names for super users how the server's PHP sends
the checks: `curl_multi` (side by side), `curl_exec` (one after the other, where `curl_multi_exec` is disabled),
`streams` (PHP's own network functions, where curl is missing or both curl ways are disabled) or `none`. `internetFeaturesOff` is true while Matomo's internet
features are switched off and `checkWithInternetFeaturesOff` is not set: no checks are sent, and the addresses carry
the note `internet_off`. For super users `cron` says whether a system cron runs the checks more often than hourly
(`active`), when the check command last ran (`lastRunAt`), the spacing of the checks while a cron runs them
(`intervalSeconds`, in seconds) and the cron line with this Matomo's console path (`line`). With `idSite=0`,
`suggestedLoginHost` names for super users the other host the latest check of Matomo's interface ended on, usually its
single sign-on (Matomo's row of `getSitesOverview` has it too); once a person has confirmed that it is this Matomo's login,
`setLoginHost` saves it as the setting "Login host for single sign-on" and checks the interface at once. The check run
that ends the outage which the missing setting explains (every failed check of it ended on that host) names it, wherever
the setting was saved: here, in the settings or in the config file. For 24 hours from then on, or until a second such
outage ends (only the latest one can be cleared), `getIncidents` gives it `clearable: true` for super users (`false` for
everyone else and every other outage), `getStatus` with `idSite=0` (`loginHostOutage`, for super users, `null` for
everyone else), Matomo's row of `getSitesOverview` (`loginHostOutage`) and the answer of `setLoginHost` (`outage`) name it with its start and end, and `clearLoginHostOutage`
counts it as reachable, while the setting still names that host and no results from outside are active. Afterwards it
counts neither as an outage nor as downtime, and `getIncidents` gives it the type `cleared`. This cannot be undone.
`loginHostPending` names the setting's host for super users (`null` for everyone else) while the interface still reads
down only because its latest check ran before the setting was saved: the next check uses it, `checkNow` with `idSite=0`
at once. `loginHostInUse` names that host while the interface counts as up through it. Matomo's row of `getSitesOverview`
has both too, and `outsideSource`: when the latest results checked from outside arrived (`resultsAt`), whether the
plugin that delivers them sends alerts itself (`alerts`) and until when somebody paused all of them (`pausedUntil`, `null`
without a pause), `null` while none delivers them. `outsideActive` of `getStatus`
says for everyone whether such results count now, and `outsideResultsAt` when the latest of them had arrived that this
answer knows (`null` while none count); while none count, `outsideLastAt` names when an address of the website was last
checked from outside, or when the latest results came, once the plugin that delivers them ended its checks (once that plugin
is gone, the end of the latest hour measured from outside). Asking for the status can make that plugin fetch new results: when
two answers differ there, ask again for what was read meanwhile. An outage that is open when the checks stop sending (notes `internet_off`, `php_disabled` or
`needs_intl`) ends at its last failed check in `getIncidents`, not at the time of a check that sent nothing.
An outage from outside that is still open when the checks of its address from there end has `openAtEnd`: it ends at the
latest of them in `getIncidents`, but nobody saw it end, so it lasted at least `durationSeconds`.
`detectTargets` names why the website's main page could not be read (`readError`).
`getResponseTimes` answers with the values Visitors > Uptime shows hour by hour or day by day when called with
`grain=timeline` (hours for a day, else days; `grain=hour` and `grain=day` ask for one of the two): one point for each
hour or day with a check or a tracking request, with its median, 95 % value, maximum and number of measurements, and
how many of its checks succeeded (`upSamples`). With `targetKey=processing` it is the tracker's processing time of real
tracking requests; a day's median and 95 % value are those of all its measured requests, or an approximation for the
days named under Usage. Each of these hours or days also says whether it counts as slow (`slow`: its median above the
setting "Slow tracker from (ms)", from 20 measured requests on, the rule of `getStatus`; past hours and days too are
judged by the setting's current value, an earlier value is not kept); Visitors > Uptime counts them under the tracker's
row ("3 hours above 1,000 ms").

| Method | Example |
|---|---|
| `getStatus` | `?module=API&method=FeinwerkUptimeMonitor.getStatus&idSite=1&format=json` |
| `getUptime` | `?module=API&method=FeinwerkUptimeMonitor.getUptime&idSite=1&period=month&date=today&format=json` |
| `getResponseTimes` | `?module=API&method=FeinwerkUptimeMonitor.getResponseTimes&idSite=0&period=year&date=today&targetKey=processing&grain=timeline&filter_limit=-1&format=json` (with `filter_limit=-1` also the days after the first 100) |
| `getTimeline` | `?module=API&method=FeinwerkUptimeMonitor.getTimeline&idSite=1&period=week&date=today&format=json` (the hour strip; at most 366 days) |
| `getIncidents` | `?module=API&method=FeinwerkUptimeMonitor.getIncidents&idSite=1&period=month&date=today&limit=1000&filter_limit=-1&format=json` |
| `getCertificates` | `?module=API&method=FeinwerkUptimeMonitor.getCertificates&idSite=1&format=json` |
| `getTargets` | `?module=API&method=FeinwerkUptimeMonitor.getTargets&idSite=1&format=json` |
| `addTarget` | `?module=API&method=FeinwerkUptimeMonitor.addTarget&idSite=1&kind=proxy&url=https://www.example.com/matomo.php` (POST) |
| `updateTarget` | `?module=API&method=FeinwerkUptimeMonitor.updateTarget&idSite=0&targetKey=tracker&url=https://matomo.example.com/js/tracker.php` (POST) |
| `deleteTarget` | `?module=API&method=FeinwerkUptimeMonitor.deleteTarget&idSite=1&targetKey=proxy` (POST) |
| `detectTargets` | `?module=API&method=FeinwerkUptimeMonitor.detectTargets&idSite=1&apply=0&format=json` |
| `checkNow` | `?module=API&method=FeinwerkUptimeMonitor.checkNow&idSite=1` (POST, once a minute) |
| `setLoginHost` | `?module=API&method=FeinwerkUptimeMonitor.setLoginHost&host=login.example.com` (POST, super users) |
| `clearLoginHostOutage` | `?module=API&method=FeinwerkUptimeMonitor.clearLoginHostOutage&idIncident=123` (POST, super users, the outage with `clearable: true` in `getIncidents`) |
| `getSitesOverview` | `?module=API&method=FeinwerkUptimeMonitor.getSitesOverview&filter_limit=-1&format=json` (super users) |
| `getExternalSources` | `?module=API&method=FeinwerkUptimeMonitor.getExternalSources&format=json` |

## Feedback and support

Under **Visitors > Uptime** you can tell us with one click whether the uptime page shows Matomo and your website
correctly. Your vote goes from your Matomo server to Feinwerk together with the plugin and Matomo version, your browser
family and the interface language, nothing else. To switch the question off:

```ini
[FeinwerkUptimeMonitor]
feedback = 0
```

**Support** next to it opens the [Feinwerk contact form](https://feinwerk.io/en/contact?service=plugins).

## Installing the Feinwerk Connector

The free Feinwerk Connector installs, updates and licenses Feinwerk plugins inside Matomo. The easiest way to get it is
the Matomo Marketplace. While it is not active, super users also find a section "Feinwerk Plugins" in Matomo's
Administration with the entry "Install Feinwerk Connector" ("Activate Feinwerk Connector" when its files are already
there). One click installs it from the Matomo Marketplace and activates it; as with every plugin install, Matomo first
asks for your password. Where Matomo cannot install from its Marketplace (Marketplace, internet features or plugin
administration switched off), the page explains the manual way instead. It also does so when the installation fails, for
example because a firewall blocks plugins.matomo.org: with Matomo's message and a button to try again. When it stopped
while the files were copied, for example on a full disk, the page removes what this attempt copied, and after a request that
was interrupted it offers the installation again. Where the connector's folder is a link or a git checkout, the entry reads
"Feinwerk Connector", nothing is installed, and the page says how to update the connector there. In Matomo for WordPress the
connector is installed as a WordPress plugin through Matomo Analytics, Marketplace. The connector needs PHP 8.1. Nothing is
downloaded before you click.
To hide the entry, add to `config/config.ini.php`:

```ini
[FeinwerkUptimeMonitor]
connector_installer = 0
```

The same line in the section `[FeinwerkMarketplaceConnector]` hides it for all Feinwerk plugins.

## Tips from Feinwerk

Under the feedback question on **Visitors > Uptime** the plugin shows one short line with a tip on another Feinwerk
offer, for example Feinwerk Sentinel or Feinwerk Campaigns; on a dashboard, the uptime widgets show the same tip as one
small card. Only users with admin access to at least one website and super users see them, and only in Matomo's
interface: never in embedded widgets, exports or API results. A tip for a Feinwerk plugin you already have installed is
not shown, and "×" hides a tip for 30 days in your browser. A tip on a paid plugin names its free trial and price when
the Feinwerk Marketplace Connector (5.16.0 or later) reports one; for super users its link then opens the plugin's
window inside Matomo. The tips are part of the plugin: nothing is loaded from outside and nothing is sent. Links that
leave Matomo open in a new tab and carry only the campaign parameters `mtm_campaign`, `mtm_source` and `mtm_content`.

Where the admin page says that Matomo cannot report its own complete outage, super users read in one sentence that Uptime
Monitor Pro does, and under the newest gap in the list of outages that it also checks while Matomo or its cron is not
running, each with a link to its page, as long as Pro is not installed. Where this Matomo can start its free trial, both
sentences name the trial and the price, and the link opens the window in Matomo where the trial starts.

To switch the tips and these sentences off for this plugin, add to `config/config.ini.php`:

```ini
[FeinwerkUptimeMonitor]
promotions = 0
```

The same line in the section `[FeinwerkMarketplaceConnector]` switches them off for all Feinwerk plugins. Recent
versions of the Feinwerk Marketplace Connector also have the setting "Show notes on other Feinwerk offers".

## Privacy

The checks send requests only to your Matomo and to the addresses of your websites, with the User-Agent
`FeinwerkUptimeBot`, which Matomo's bot detection does not count as a visit. Nothing is sent to Feinwerk unless you
answer the feedback question (see "Feedback and support"). The plugin
stores the results of the checks and, for the tracker's response time, the time and duration of sampled tracking
requests, never anything about visitors. Raw results are kept 14 days, hourly values 90 days, daily values and
outages 400 days.

## License

GPL v3 or later, see `LICENSE`.

## Author

Peter Boehlke, [Feinwerk.io](https://feinwerk.io) · support@feinwerk.io
