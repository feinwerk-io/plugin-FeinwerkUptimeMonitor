# Changelog

## 5.26.0

- With Matomo 5, when the cron job or the server ran a PHP version older than 7.4, this plugin stopped Matomo with a syntax error:
  a cron job archived nothing, and on such a server the login page showed an error and no visit was recorded. This plugin no
  longer stops Matomo there: Matomo only leaves it out, and it can be uninstalled. The plugin itself still needs PHP 8.1 or
  later, so please let the cron job use it, too.
- Tracking requests that Matomo refuses (an unknown website, a wrong token) no longer count in the response time of the tracker. On
  many servers they did until now, and as they are answered quickly, the time could read too low.

## 5.25.0

- The dashboard widget "Uptime: Matomo" says what the tracker's value is: "46 ms Tracker processing time, median of the last
  hour" instead of only "Tracker". In very narrow columns the small line chart stands below the words, so that no word breaks in
  two, and screen readers no longer hear twice what it shows. When the period shown has no tracking requests but the last hour
  has, the chart is left out: it showed the response times of the checks beside the processing time.
- Feedback row under Visitors > Uptime: a double click on the thumb down no longer opens the contact form.
- Installing the Feinwerk Connector: Matomo now remembers an installation that was interrupted, for example by a time limit or a
  full disk. The page then says so, offers the installation again, shows the steps by hand and no longer offers to activate
  incomplete files.
- Installing the Feinwerk Connector: the installation also works on servers whose database ends idle connections early.
- Installing the Feinwerk Connector: while another installation is still running, the page says so and offers to try again.
- Installing the Feinwerk Connector: when the connector's folder is a link or a git checkout, the page now says so and how to
  update the connector there.

## 5.24.1

- Administration > Feinwerk Plugins, the page that installs the Feinwerk Connector: when the download brings no file, the
  installation stops with a message, and the page shows how to install the connector by hand.
- On the same page, two installations started at the same time, for example by two super users or a second click after loading
  the page again, now run one after the other.

## 5.24.0

- The dashboard widgets "Uptime: Matomo" and "Uptime: Website" show one line per value at every width, also with one uptime. Until
  now a wide widget had narrow columns side by side as long as there was only one uptime, and changed its form when the checks
  from outside stopped. The tracker's sparkline stands right after its words at every width. The date or time from which a value
  was measured ("since Nov 16") no longer breaks over two lines.
- On a day or in a period before the measurements began, these widgets now say so ("Nov 20: not measured") instead of only
  showing a grey strip.
- Where only some of the addresses have a certificate, the certificate's line in these widgets names its address.
- Administration > Feinwerk Plugins, the page that installs Feinwerk Connector: when the installation fails, for example because a
  firewall blocks plugins.matomo.org, the page says so in your language with Matomo's message, a button "Try again" and the
  steps to install the connector by hand. An installation that stopped halfway, for example on a full disk, no longer leaves
  half a connector behind, whose activation could stop every page of Matomo: the page offers to install it again, also when it
  is opened later. The steps by hand link to the plugins page and name the connection the connector needs. On phones and tablets
  a long path in the message no longer makes the page wider than the screen, the copy button of the console command no longer
  covers the command, and after copying the focus stays on it.
- In a narrow dashboard column and on small phones the icons "Check now" and "Edit check targets" no longer stand out over the
  edge in languages with long words for the time of the last check, for example Greek and Danish.

## 5.23.0

- The dashboard widgets "Uptime: Matomo" and "Uptime: Website" show one line per value as soon as there are two uptimes, from the
  Matomo server and from outside, instead of up to four narrow columns side by side. In a narrow dashboard column (below about 400
  pixels) "Uptime: Website" always does so, as "Uptime: Matomo" already did. Where the addresses have different certificates, the
  line of the certificate that runs out first names its address. With few checks, the line of the uptime says only how many ("10
  checks"); "about one per hour" is in its tooltip. In a wide widget the tracker's sparkline stands right after its words.
- Administration > Feinwerk Plugins, the page that installs Feinwerk Connector: when the installation fails, the message about it has
  the focus, so that screen readers read it out. The console command has Matomo's copy button and wraps on phones, and the
  two downloads are named as alternatives ("or").
- Visitors > Uptime and the dashboard widgets: after Uptime Monitor Pro was deactivated or removed, a gap at the end of an
  earlier period is a gap in its measured share, too, no longer read as the end of the checks from outside. "from outside
  until ..." usually names the minute then, as the list of outages does (`outsideLastAt` of `getStatus`, for 90 days).
- Visitors > Uptime on phones: in the list of outages, each of several long addresses begins on a line of its own.
- Visitors > Uptime and the dashboard widgets, websites in time zones with half hours, such as India: a short time measured from
  outside, such as twenty minutes, names its whole measured share. Until now it could be half of it.
- An outage seen from outside of whose address nothing else measured from outside is left ends at its start when the checks of
  that address end, instead of lasting until that moment.

## 5.22.0

- Administration > Diagnostic > Uptime Monitor: with Uptime Monitor Pro, "Checks and alerts" always begins with what needs
  action, such as alerts that reach nobody (also while Feinwerk Sentinel sends its own), checks from outside that have stopped
  or alerts from Feinwerk Sentinel that can come late. Without a cron the help to set one up stays folded.
- Administration > Diagnostic > Uptime Monitor: while the Matomo server checks at most hourly, the line about its checks says that
  alerts from Feinwerk Sentinel can come late, also when a plugin that checks from outside sends alerts.
- Administration > Diagnostic > Uptime Monitor: with a plugin that checks from outside, and while Matomo's internet features are
  switched off, the line about the checks from the Matomo server says only that it sends none, no longer how often it checks.
- Administration > Diagnostic > Uptime Monitor: while Matomo's internet features are switched off and only Feinwerk Sentinel sends
  alerts, its line has no green tick any more: Sentinel hears only of outages that the Matomo server finds, which sends no checks then.
- Administration > Diagnostic > Uptime Monitor: where it says who receives the alerts of Feinwerk Sentinel, it also names who
  gets those about a website.
- An outage seen from outside that was still open when the plugin that checks from outside was removed stays on Visitors > Uptime
  and in the dashboard widgets after the address is changed.
- Visitors > Uptime: an address that is no longer checked from outside while others are says "Not checked" in its row "From
  outside", which had an empty cell.
- Visitors > Uptime and the dashboard widgets: several addresses of a website that differ only after the "?" are named with that
  part. Until now they had the same name. A long address breaks inside the line about what is down and inside the outage list.
- Visitors > Uptime and the dashboard widgets, websites in time zones with half hours, such as India: once the checks from outside
  have stopped, "from outside until" names the same time and day as the outage list, also in the hour after the last check and
  shortly before midnight.
- Visitors > Uptime and the dashboard widgets: once the checks from outside have stopped, "measured ... of the time" counts only
  the time up to then. Until now that share fell further with every hour after the last check.
- Visitors > Uptime and the dashboard widgets: where the checks began inside the period, the tooltip of an uptime names the same
  measured share as the text beside it, that since the first check. Until now it named that of the whole period.
- Visitors > Uptime and the dashboard widgets: where the checks from outside both began and ended inside the period, one phrase
  says from when to when ("from outside, Dec 23 to 25"), instead of "from outside until Dec 25" and "since Dec 23".
- Visitors > Uptime and the dashboard widgets: where the checks from outside began and ended within the same hour, their
  beginning is right. Until now it could be later than their end.
- Visitors > Uptime and the dashboard widgets: once the checks from outside have stopped while Uptime Monitor Pro is still
  active, a gap at the end of an earlier period is a gap in its measured share, as before the stop, and no longer read as their
  end ("from outside until Nov 27").
- The dashboard widgets in a very narrow column: the values from the Matomo server and from outside stand alike under their
  names. Until now only those from the server moved to a line of their own.
- Visitors > Uptime: a page left open past midnight speaks of the day it shows ("Nov 24: 1 outage"), no longer of "Earlier today".
- Visitors > Uptime: the line about a day's outages says "at least" whenever the list below it does, also when an outage of Matomo
  overlaps one of the website whose end nobody saw.
- Visitors > Uptime and the dashboard widgets: an outage seen from outside also shows where the checks from outside have
  stopped after a very small part of the period, such as a few minutes of a month. Until now nothing from outside was shown then.
- "Uptime: Matomo" and "Uptime: Website": after the checks from outside have stopped, the widgets show both uptimes of the
  period, the one from the Matomo server and the one from outside, each with where it was measured from, and in the list of
  the website's addresses too where they differ. Until now they showed only the lower one, which could be that of a few
  minutes in the night. Where the Matomo server checks rarely, its uptime says again how many checks it rests on.

## 5.21.0

- Visitors > Uptime and the dashboard widgets: the first view after an address became unreachable from outside says at once
  since when, with the right uptime. Until now it could leave out the time and show 100% until the page was loaded again.
- Websites in timezones west of UTC, such as New York: during most of the day the uptime screens could name an address that is
  not reachable without the time since when, and as not reachable at all although only one side, the Matomo server or the
  checks from outside, did not reach it. The same in timezones east of UTC, such as Berlin, in the first hours of the day.
  In the API, `lastN`, `previousN` and ranges that end `today` or `yesterday` now go by the website's day.
- When no results from outside had come for more than two hours, for example after a night without a visit, and opening the
  page fetches new ones, Visitors > Uptime, the widgets and Administration > Diagnostic > Uptime Monitor show them at once.
  Until now the first view left them out and called the checks from outside not active, or said "Everything reachable"
  although an address was not reachable from outside.
- Visitors > Uptime and the widgets: when several addresses are not reachable, the line above them names the reason, and
  whether they fail from the Matomo server or from outside, only when it is the same for all of them. Until now it named
  those of the first address.
- Administration > Diagnostic > Uptime Monitor: while Uptime Monitor Pro and Feinwerk Sentinel both send alerts, one row
  names both and what each of them alerts for.
- Administration > Diagnostic > Uptime Monitor: while the alerts of Uptime Monitor Pro are paused, the row about the alerts
  says until when (needs a version of Uptime Monitor Pro newer than 5.10.0).
- Administration > Diagnostic > Uptime Monitor: when the alerts of Uptime Monitor Pro reach nobody for one of the addresses
  it checks, the page says so instead of "No alerts", as the alerts for the other addresses do arrive.
- Administration > Diagnostic > Uptime Monitor: without a cron, while Uptime Monitor Pro checks from outside and sends
  alerts, "Checks and alerts" begins with these two. The checks from the Matomo server follow in one line, and "Set up a
  cron" opens how to have them every minute. Where the alerts of Feinwerk Sentinel go opens with "Who receives them?".
- Without a cron for the checks: while the addresses are checked from outside too, the note about it on Visitors > Uptime
  and the administration page speaks only of the checks from the Matomo server. It warns of late alerts only while Feinwerk
  Sentinel alone sends them. The row in Matomo's System Check no longer speaks of alerts.
- Visitors > Uptime, the widgets and Administration > Diagnostic > Uptime Monitor: the line above is red as soon as one
  address is not reachable. Until now it was amber when several of them were not ("3 of 5 addresses not reachable"). Amber
  now has one meaning there: only the Matomo server cannot reach an address, from outside it can be reached.
- Visitors > Uptime with checks from outside: the table names their side "From outside", as the strips and the list on
  phones do.
- Visitors > Uptime and the widgets: what was measured from outside stays on its days when those checks stop, for example
  after the license of Uptime Monitor Pro ended, marked "from outside until 6:09 PM". Until now such a day showed 100% and
  no outage. An outage that was open at that time is listed with "at least" and the time known until then. The note that
  the checks from outside are not active also says when their latest results arrived, on the administration page too.
- The same when the checks from outside end for one address only, for example because somebody switched them off while it was
  down: its outage is listed with "at least 12 min" and "from outside until 6:09 PM, still open then". Until now it looked
  as if it had ended. In the API `getIncidents` marks such an outage with `openAtEnd`.
- The question before "Count as reachable": its buttons stand right under its words, also where the question is short.
- Check targets: a space or a wrong port in an address, or one that is too long, is named in plain words while it is typed.
- Check targets: screen readers hear that a field is wrong also when it was emptied or the server refused its address.
- Check targets: while something you typed is not saved, the button at the foot of the panel reads "Save and check" ("Save
  and close" where no check follows). One click saves every address that is right and says at each of the others what is
  wrong. The button "Save" beside each changed address is gone; the cross there closes the field without saving. "Add"
  still adds one address and keeps the panel open, and Enter still saves the address in its field.
- Check targets: what is wrong with a changed address stands right under its field. On phones the pencil, the bin and the
  cross have more room for a finger.
- Check targets: after the address of a target that is switched off was changed, or one was added and deleted again, the
  page no longer says that the next check includes it.
- Administration > Diagnostic > Uptime Monitor: "Saved. The next check includes the new address." stands in the row of the
  changed address, no longer above the table, where it was out of sight with many websites.
- Administration > Diagnostic > Uptime Monitor: when a website moves out of the table because its changed address cannot be
  checked, the keyboard focus goes on to the line under the table that names it. When its row only moves, the focus stays on
  its pencil.
- Administration > Diagnostic > Uptime Monitor: the time of the latest results from outside fits the table beside it. Until
  now it could be older than the checks shown there.
- Administration > Diagnostic > Uptime Monitor: when a changed address cannot be checked at once, for example within a
  minute of the last check, a line says that it is saved and that the next check includes it.
- Administration > Diagnostic > Uptime Monitor: when neither a check nor the new data are answered, one message says so
  instead of two that contradict each other.
- Check targets: the message at an address that could not be saved goes as soon as you change the address or close its form.
- Check targets: the focus moves on to the address that could not be saved when the one before it was saved after all.
- Single sign-on: on the administration page the question before "Count as reachable" is shorter, it no longer repeats the
  dates of the sentence above it.
- Single sign-on: when another check is running while you count an outage as reachable, the message is no longer red.
- Visitors > Uptime on phones: screen readers read an uptime and how much of the time was measured as separate words.
- In a very narrow dashboard column the card of a paid plugin shows its whole sentence, also while another Feinwerk plugin
  with an older version of the card is installed.
- In a language of Matomo that Uptime Monitor has no texts for, dates, times and numbers are in English as well, like the
  words around them. Until now both were mixed.
- API: `getStatus` says whether results checked from outside count now (`outsideActive`) and when the latest ones arrived
  that the answer knows (`outsideResultsAt`). Matomo's row of `getSitesOverview` says when they arrived, whether the
  plugin that delivers them sends alerts itself and until when they are paused (`outsideSource` with `resultsAt`, `alerts`
  and `pausedUntil`; the last one also in `getExternalSources`).
- 24 further languages, among them Dutch, Polish, Portuguese, Swedish, Turkish, Japanese and Chinese.

## 5.20.0

- On a slow server Visitors > Uptime, its dashboard widgets and the administration page no longer stay empty. And from
  this version on a browser no longer goes on after an update with the scripts of the version before, which could last for up
  to 100 days. Both could happen since 5.12.0.
- With Feinwerk Sentinel and Uptime Monitor Pro: Sentinel alerts again when Matomo or a website is down at an address that
  Pro does not check from outside, for example one switched off in Pro or one beyond the number of addresses it checks, as
  far as the Matomo server can check it. So far nobody alerted for them while Pro sent alerts. An outage of an address
  that Pro checks is still announced once, by Pro. For a new address in its first hour, and when no results have come from
  outside for more than two hours, both may alert.
- An alarm that Sentinel has open for an address when Pro begins to check it no longer ends without an all-clear: it stays
  open until the address can be reached again from the Matomo server and from outside.
- Administration > Diagnostic > Uptime Monitor: while Uptime Monitor Pro and Feinwerk Sentinel both send alerts, it says
  which of them sends the outage alerts for which addresses.
- Single sign-on: Administration > Diagnostic > Uptime Monitor leads through a login host entered in the settings as
  Visitors > Uptime does: Matomo's row says that the next check uses it, with a button that checks at once, and as long as
  an outage can be counted as reachable, a line above the websites names it and has the button, also after the page is
  loaded again. API: `loginHostPending` and `loginHostOutage` in Matomo's row of `getSitesOverview`.
- Single sign-on: when the only outage of today is the one the missing login host made, Visitors > Uptime tells it in one
  line, "Earlier today", with the link to its row under it, instead of telling it twice.
- Single sign-on: when the server takes more than a minute to answer "This is our login" or "Count as reachable", its answer
  still counts: the result takes the place of the message that the request did not go through.
- Check targets: an address that was found and that you have adopted is no longer offered again.
- Check targets: when an answer of the server is lost, the message stands at the address that was not saved, also after "Done"
  with several changes and after "Try again". An address that was saved is checked as usual.
- Check targets: a tracking proxy that you adopt or add is no longer replaced by another one still typed in the form above.
- Check targets: closing the panel while a change is being saved shows the new state on the page as soon as it is saved.
- Check targets: an address with a user name and password, and for the tracker, matomo.js and a tracking proxy one with "?" or
  "#", is refused with the reason while you type it, no longer only after saving and partly in English.
- Check targets: a screen reader hears at the field why the address in it is wrong, and "Done" goes to that field in the row to
  add an address as well.
- Check targets: what you type on in a field while "Done" is saving is no longer lost: the panel stays open with it.
- Check targets: Enter in an address field while another change is being saved no longer sends a second change beside it, after
  which the older address could stay. What you typed stays in the field.
- Check targets: "Try again" no longer moves the cursor out of a field, and a screen reader hears which address a field
  belongs to.
- "Check now" on Visitors > Uptime: when the new data take more than a minute, the time of an older check is no longer given
  as the result; the result comes with the data.
- "Check now" with three or more Tag Manager containers says how many were checked instead of naming each one.
- Keyboard and screen reader: the focus is no longer lost when "Check now" at the login host is answered late on Visitors >
  Uptime, or when the data of Administration > Diagnostic > Uptime Monitor cannot be loaded: it goes to the headline or to
  "Try again".
- In a very narrow dashboard column a long word in the card of a paid plugin breaks instead of being cut off at the edge.

## 5.19.0

- Requires Matomo 5.12 or later (Matomo 5 and Matomo 6). On an older Matomo the installed version goes on working; updates
  are offered again once Matomo is updated.
- Single sign-on: "Count as reachable" asks before it counts: how long, from when to when, and that this cannot be undone.
  Enter pressed twice, a double click or a double tap ends at that question and counts nothing, so the button works at
  once, no longer only after a second. If the question moves on the page, for example because "Show more" shows another
  outage above it, it closes; a click that finds it moved counts nothing and says so.
- Single sign-on: "Count as reachable" is offered for 24 hours after the check that ended the outage (so far one hour), or
  until a second such outage ends. An outage that is offered while you update keeps its hour.
- Single sign-on: when the login host was entered in the settings, Visitors > Uptime says so under the red headline: the
  next check uses it, with a button that checks at once.
- Single sign-on: as long as an outage can be counted as reachable, a line under the headline says so to super users, from
  when to when it was and where in the list. It stays after the page is loaded again and leads to the outage's row, from
  another date to that day's page.
- "Check now" on Visitors > Uptime checks Matomo's own addresses too when a super user clicks it.
- "checked 4 minutes ago" beside a headline is now the time of the check that headline comes from: beside a red one that of
  the side that finds the address down (the Matomo server or outside, the newer check when both do), beside "Everything
  reachable" that of the address checked longest ago. After "Check now" by an admin of a website it could say "checked
  this minute" although Matomo was not checked. Where no line has the time of that check, one below names what was
  checked: "This website: checked this minute".
- API: `getStatus` with `idSite=0` names for super users the login host the next check uses (`loginHostPending`) and the
  outage that can be counted as reachable (`loginHostOutage`).
- Single sign-on: no empty space any more under "The login host was missing." in the outage's row.
- When the connection is lost right after a click, the button no longer stays busy until the page is loaded again: after a
  minute "Check now", "Switch to https", "Show more" and the panel "Check targets" say that the request did not go through,
  and the button works again. After "This is our login" and "Count as reachable" the page first looks whether it was done
  all the same, and then shows that instead.
- "Check targets": an address typed in one row is no longer lost when another change is saved before it, such as another
  address switched off or added, or when another row is opened for a change or its question is left: "Done" saves every
  changed address. What is typed on while a slow server still saves stays in its field.
- The uptime widgets no longer ask for all their data again when a window of Matomo, such as Row Evolution, opens or closes
  while they load.
- Feedback row: the thumbs and "Support" are easier to tap, and so are the links of the tip below it and of the card on
  the dashboard. A thumb chosen by keyboard keeps its colour, which is easier to see in light mode.
- Feedback row: after a tap on a thumb its tooltip closes at once and no longer covers the tip below the row.
- Feedback row: after a thumb down the thanks ends with the link to write to us, in place of the support link beside it.
- Dashboard: the card about a paid plugin says in one short sentence what the plugin does, no longer cut off, not even in
  a very narrow column, and admins read in a shorter line whom to ask for the free trial.
- Dark mode: the focus frame is easier to see: of the links in the answer, the tables and the hints on Visitors > Uptime, in
  the uptime widgets and on the admin page, and of the link and the close button of the tip and of the card.
- Admin page on phones: "This is our login" and "Use the setting again" are easier to tap.
- Dark mode: the small word in the Feinwerk logo is easier to read.

## 5.18.0

- Single sign-on: "Count as reachable" now stands in the outage's row on Visitors > Uptime, for super users, for an hour
  after the check that ended the outage. It is there on every date that shows the outage and after the page was loaded
  again, also when the login host was entered in the settings or in `config/config.ini.php`, and that row is never hidden
  behind "Show more". After "This is our login" a line under the headline leads to it. The admin page still offers it
  right after "This is our login". Where the row names other addresses too, the sentence before the button names the
  interface: only its time is counted.
- Single sign-on: "Count as reachable" cannot be undone, so it takes no click for a second after the button came or moved
  on the page and after a click on anything else, for example the first tap of two on "Show more".
- Single sign-on: "Count as reachable" is offered only for an outage in which every failed check ended on the login
  host. Before, the last failed check decided, so an outage in which Matomo first answered with another unexpected page
  could be offered, too. An outage that is open while you update is still offered by its last failed check.
- Single sign-on: in Matomo 5.0 the tooltip of "This is our login" no longer stays on the screen after the click.
- Single sign-on: "Counted as reachable." starts at the left edge of the line it replaces.
- Single sign-on: "This is our login" can wait for another check run without running into the server's time limit where
  that limit counts the waiting (Windows).
- With Feinwerk Sentinel 5.8.0 or newer, the messages of its check U05 (an IP address of the website does not work) show
  only to users with admin access to the website, like the hints on this plugin's screens. An older Sentinel shows them
  to everyone with view access.
- The frame around an outage or an address that a link leads to is whole in the tables, also around the first and the last
  row.
- Feedback row: on small phones it asks a short question ("All correct?") where only a scrap of the whole one would fit,
  the thanks after a thumb down is shorter and fits a phone, and the support icon is easier to tap. After a vote by
  keyboard the focus goes on to the support link, and the focus frame of the row is easier to see in dark mode.
- The price in the dashboard card of a paid plugin is easier to read in dark mode.
- Single sign-on, API: the outage of Matomo's interface that the missing login host explains can be counted as reachable
  for an hour after the check that ended it, also when the login host was entered in the settings or in
  `config/config.ini.php`, or when a long check run was going at that moment. `getIncidents` marks it for super users
  with the new field `clearable`, which `clearLoginHostOutage` then accepts.

## 5.17.0

- Single sign-on: after a super user has confirmed the login host, one more click counts the time in which Matomo's
  interface seemed to be down only for that missing setting as reachable ("Because the login host was missing, the
  interface counted as not reachable since Dec 8, 2026, 3:20 PM."). The uptime, the strips and the number of outages then
  read as if the interface had been reachable; real outages in the same hours stay. The outage stays in the list as a
  muted row whose cause says why. This cannot be undone. It is offered right after the login host was confirmed, until
  you leave the page or choose another date, only when the missing login host explains the whole outage as far as the
  checks of the last 14 days show, and not while Uptime Monitor Pro checks from outside. In the API: `outage` in the
  answer of `setLoginHost`, which waits up to 10 seconds while another check run is going, the new method
  `clearLoginHostOutage` (super users, within an hour after that answer) and the type `cleared` in `getIncidents`.
- The tip about a paid plugin by Feinwerk (under Visitors > Uptime and in the dashboard widgets) names its free trial,
  where this Matomo can start one, with the price small beside it. Super users get to it with one click; admins of a
  website learn that their super user can start it, in the tip line after what the plugin does. Needs Feinwerk
  Marketplace Connector 5.16.0; without it nothing changes. `promotions = 0` switches all tips off, as before.
- The sentence about Uptime Monitor Pro (admin page and under the newest gap in the list of outages, super users only)
  names the free trial in the same way; its link then opens the window in Matomo where the trial starts.
- The sentence and the link of the tip line stand on one height with the logo and the x.
- After a vote in the feedback row the thanks has more room on phones and narrow pages: where it would be cut, the
  support link shows only its icon.
- After "Try again" the page stays where you scrolled to meanwhile when the data come; before, it could jump back to the
  top.

## 5.16.0

- The first check runs by itself: when a website or Matomo was never checked, opening Visitors > Uptime checks it at once
  (for users with admin access to the website, Matomo's own addresses for super users), and the page says so and shows
  the results as they come in; on a past date without any measurement it then opens today's page. The admin page does the
  same on a new installation: Matomo first, then the first 10 websites one after the other; the others follow with the
  regular checks.
- Single sign-on: when the check of Matomo's interface ends on another host, super users read which one right under
  the headline of Visitors > Uptime, on every date, and on the admin page (there once the first checks are through),
  with the question whether that is Matomo's login. One click saves it as the setting "Login host for single sign-on"
  and checks the interface at once; it is never saved by itself. While the interface counts as reachable through that
  host, its address names it, with a link to the setting. A login host fixed in `config/config.ini.php` comes as the
  line to change, to copy. In the API: `suggestedLoginHost` and `loginHostInUse` in `getStatus` and
  `getSitesOverview`, and the new method `setLoginHost` (super users).
- The admin page says on a line of its own that Matomo cannot report its own complete outage, whether or not Feinwerk
  Sentinel sends alerts. Super users also read there that Uptime Monitor Pro reports such outages from outside, and under
  the newest gap in the list of outages that it also checks while Matomo or its cron is not running; `promotions = 0`
  switches both sentences off.
- One line under the time axis of Visitors > Uptime says how the uptimes above it were measured: since when, in the
  period in which the checks began, and how many checks there were where they run only every half hour or hour
  ("Measured since 4:18 AM, 5 checks, about one per hour."). The time before the very first check no longer counts as
  missed: a new website starts with its uptime alone. A strip names its own start and number of checks, or the
  measured share, only where it differs or where time was missed after the first check. The cells say how many checks
  they stand for ("10:00 AM: uptime 100%, 1 check"), and so do the widgets, which name the start beside their uptime
  ("since 11:00 PM"). With a cron that checks every few minutes, and for checks from outside, everything else reads as
  before. In the API each cell of `getTimeline` has `checks`, and the answer `measuredSince`.
- With checks from outside: the note about addresses that the Feinwerk Uptime service reaches only through its second
  address says "IP address" for the service's own addresses ("Only through the second IP address", "so that the service
  can check the website from these IP addresses too"), so they are not mistaken for the website's. A group with Matomo's
  own addresses and a website's says what to do, or the likely cause, in one sentence that names both firewalls.
- The dashboard widgets end that note's count line with "Open the uptime page", which opens today's page, where the
  copy button and what to do are. While an address is not reachable, their link opens today's page too, also from a
  dashboard of another date.
- A website or app without a web address no longer promises a check that never comes: Visitors > Uptime and the widget
  "Uptime: Website" say that there is no address to check, and lead admins of the website to the check targets, where they
  can add one.
- When the overview on the admin page cannot be loaded, only the plugin's own message shows, with the reason Matomo
  gave where it gives one, and Matomo's red notification no longer appears beside it or stays after a successful "Try
  again". Error messages on Visitors > Uptime show quotation marks and ampersands as such.
- In the check targets, a long address breaks after its dots and slashes and before a "?", never inside "https://";
  the pencil and the trash icon show a clearer focus ring, also after a click and in dark mode. French: the reset
  question names the "valeur du paramètre Adresse du tracker".
- Choosing another date or menu item while Visitors > Uptime or a widget still loads no longer leaves it at "Loading"
  until the browser page is reloaded. When the data take longer than a minute, for example on a busy server or after a lost
  connection, the page and the widgets say so and offer "Try again"; what they show stays, and the data still appear
  whenever they come.
- During the first check, the headline names what already has a result first and says "Checking" for the rest; the check
  targets say that the website's address is being looked for. When the panel closes or "Try again" worked, the keyboard
  focus goes on from the pencil. Focus rings are clearly visible in dark mode everywhere, and the ring around a table row
  no longer covers its text.
- With a cron that runs the checks every few minutes, a pause of Matomo or its cron is listed among the outages from
  the time the measuring stopped, as the strip above shows it; it was listed up to two hours too short.

## 5.15.0

- With checks from outside: when the Feinwerk Uptime service reaches addresses only through its second address, each
  of them shows a short marker, and each group of Visitors > Uptime says it once under its heading: how many addresses,
  and what to do (like the hints, for users with admin access to the website, for Matomo's own addresses for super
  users). The service's first addresses (IPv4 and IPv6) stand in that sentence, with one copy button that
  copies them, one per line; for Matomo's own addresses the sentence names the firewall in front of Matomo. Without
  these addresses the line names the likely cause. The widgets "Uptime: Matomo" and "Uptime: Website" show the marker
  and the count line.
- The question before resetting one of Matomo's own addresses leads with the address it goes back to and where that
  comes from ("Reset to ... (Matomo's own address)?"); for a switched-off check target, that the address is used once
  the target is switched on again. After the reset the focus is on that row's pencil in the check targets.
- The link "Use the setting again" under the setting "Tracker address" opens the reset question once: a reload or a
  bookmark of the page afterwards no longer opens it again; if the page could not load at first, Try again leads there.

## 5.14.0

- Hints about an address (for example that only https works or that one IP address does not work), and the reason the
  check itself found why an address cannot be checked (for example a Tag Manager container too large to read), show
  only to users with admin access to the website, for Matomo's own addresses (also Tag Manager containers on Matomo's
  address, except the hint that a container is too large) only to super users. Users with view access and anonymous
  viewers see the state without them, on every screen and in the API. Feinwerk Sentinel's check U05 (an IP address of
  the website does not work) follows Sentinel's own access rules.
- With checks from outside: when a website seems to block the first address of the Feinwerk Uptime service, the hint
  names those addresses (IPv4 and IPv6), each with a copy button, and says to allow them in the website's firewall, for Matomo's own addresses in
  the firewall in front of Matomo (with Feinwerk Uptime Monitor Pro versions that give these addresses). The dashboard
  widgets show the hint's first sentence only.
- With checks from outside: in the table of Visitors > Uptime, the outside's hint stands under the row "Outside" when
  the two sides show different values.
- The question before resetting one of Matomo's own addresses names the address checked afterwards and where it comes
  from (the setting "Tracker address" or Matomo's own address); for a switched-off address, that it is used once the
  address is switched on. Right after a reset the check targets show that address. The API's `getTargets` gives it as
  `resetUrl` and `resetFrom`.
- When the tracker endpoint or the JavaScript tracker is set by hand, a line of its own under the setting "Tracker
  address" names which one, with a link "Use the setting again" that opens the check targets at its reset question.
- In narrow dashboard columns the names of the strips wrap and their uptime keeps its room; below about 220 px the
  uptime stands under the name, and the time of the last check wraps, so nothing is cut at the widget's edge.
- After a refused reset the focus returns to the question's Reset button; after a refused "Check now" screen readers no
  longer hear "Checking". The count in "Earlier today" says that it leads to the outage list.
- The help texts of "Slow tracker" and "Certificate warning" no longer repeat the default value that Matomo shows below
  them. On the admin page the button "Use the setting again" starts at the line's start when it wraps.

## 5.13.0

- With a cron job every minute, a failed check before a short pause (for example while the daily work runs) counts for
  two minutes, no longer for up to four.
- An address that is checked about once an hour, for example because many addresses share the checks of a cron job
  every minute, keeps its measured time in the hour after its last check, also after a "Check now" shortly after
  that check.
- After a reset, the tracker endpoint or the JavaScript tracker is checked with the address of the setting "Tracker
  address" as soon as the check targets close. A switched-off address is no longer named as set by hand.
- A tracker address set by hand: the Matomo row on the admin page names which one (tracker endpoint or JavaScript
  tracker) and offers "Use the setting again", which opens the check targets right at its reset question. The setting
  "Tracker address" names the address set by hand as well.
- Matomo's own addresses are reset, not removed: the button says "Reset", and the question names what is checked
  afterwards (the address of the setting "Tracker address", or Matomo's own while the setting is empty).
- When "Switch to https" is refused, the message offers "Change the address", which opens the check targets with the
  https address filled in.
- Today's line "Earlier today" with several outages: the count leads to the newest of them in the outage list, which
  scrolls into the middle of the window.
- On phones, tapping a button in an address row no longer opens the address's tooltip over the row.
- Screen readers announce the note after "Check now" reliably.
- Dark mode: the ring of a focused row is easier to see.
- French and Italian use one form of apostrophe throughout.
- With checks from outside: when a website seems to block the first address of the Feinwerk Uptime service and its
  second address reaches the website, the address reads reachable with a quiet hint that names this (results from
  outside of Feinwerk Uptime Monitor Pro 5.3.0 or later).

## 5.12.0

- Matomo pages that show nothing of Uptime Monitor no longer carry its texts (about 25 KB less per page view), reports
  and dashboards about 5 KB less.
- Each check stores the interval of its run and counts with it. When a system cron that checks every minute is added,
  the hours and the day before keep their true uptime and measured time; before, that day could show a wrong uptime and
  far too little measured time. When such a cron is removed or stops running, the time until the hourly checks take
  over shows as not measured, as no check ran then. "Check now" between two hourly checks changes nothing in the
  measured time, and addresses that are checked only every few runs (many addresses, a short time budget) are measured
  between their checks. The update adds one column to the plugin's own table of checks; on MySQL 5.7 with a very large
  table, run it on the console with `./console core:update`. Until it ran, the checks go on as before.
- While Feinwerk Uptime Monitor Pro checks from outside but sends no alerts itself (no recipient set), Feinwerk Sentinel
  alerts about outages again; before, nobody was told about an outage then.
- When a website's address is changed in Matomo (for example from http to https, as the hint suggests), its uptime goes
  on under the same entry: the history, the strips and the outages stay. A main address changed by hand in the check
  targets is never replaced: when Matomo's address becomes the same, the entry counts as taken from Matomo again; when
  it becomes another one, that address is checked in an entry of its own. An address that is a check target already is
  not checked twice.
- A tracking proxy that was found on a website's page and is no longer there for 14 days is no longer checked, so it
  raises no outages; its history stays, and found again it is checked again. A Tag Manager container whose copy on the
  website is gone for 14 days is checked at Matomo's own address again. This is decided only on days the page could be
  read. Addresses set by hand are never affected.
- A website's addresses and Matomo's interface follow up to 10 redirects (before: 3), each one through the same address
  check, so a website that redirects several times is no longer shown as not reachable.
- While the plugin QueuedTracking queues the tracking requests (its queue switched on), the tracker's processing time is
  not measured (the requests are processed later from the queue, so the time would show the queue's work), and
  Visitors > Uptime says so.
- When the tracker address was set by hand in the check targets, a line under the setting "Tracker address" and in
  Matomo's row on the administration page says so and how to use the setting again. `getSitesOverview` returns
  `trackerSetByHand` in Matomo's row.
- Removing one of Matomo's own addresses that was set by hand (interface, tracker endpoint, JavaScript tracker) resets it:
  Matomo's address is checked again from the next run on, under the same entry, so its uptime history stays.
  `deleteTarget` returns `reset`.
- The daily search for a website's tracking code (tracking proxy, renamed tracker, Tag Manager containers) goes on after
  the website's main address was changed in the check targets, for example with "Change the address"; before, it
  stopped for that website, and `detectTargets` answered that there was no address to read.
- An address set by hand that works only with https changes with one click: "Switch to https" beside the hint saves the
  https address and checks it at once, without opening the check targets.
- A changed address says "Checking" until its first result, without the old address's uptime.
- After "Check now" or a change, the keyboard focus stays on the button when the new result changes the answer.
- The "Uptime: Website" widget names a single address that is not reachable, in red, as Visitors > Uptime does beside it;
  from two addresses on it counts them.
- Today's answer on Visitors > Uptime names the outages that ended earlier today in a muted line, "Earlier today: 1
  outage, 12 min (3:20 AM, www.example.com)"; the time leads to the outage in the list.
- A measured tracking request no longer asks the database whether Matomo started its scheduled tasks in it: the answer
  comes from the tracker cache that every tracking request already holds.
- `getUptime` counts every outage of the period in `outages`; before, the count stopped at 1000.
- Outages are read by the addresses of the website (or of Matomo) instead of through all websites' outages, which keeps
  Visitors > Uptime fast on instances with many websites.
- The plugin's screens load their scripts only when one of them is shown (Visitors > Uptime, its dashboard widgets, the
  administration page); other Matomo pages no longer load them.
- Visitors > Uptime and its widgets no longer read Matomo's plugins folder to learn whether Feinwerk Sentinel is there;
  they use Matomo's list of installed plugins. Only the administration page also looks for Sentinel's files when it was
  never activated.
- Tracker response time: requests Matomo refuses or that fail (for example an unknown website) are no longer measured,
  since their fast error answers lowered the median; a bulk request sent to an address with a query string counts as bulk.
- Measured tracking requests older than three days are removed at the start of every check run, once they are counted
  in the hours and days, so they cannot pile up when runs stop before their end.
- `updateTarget` and `deleteTarget` take only targets that `getTargets` lists: the tracker's processing time and
  retired addresses answer "unknown target" (HTTP 400), so their history cannot be lost by mistake.
- A deleted website takes its suggestions with it; addresses found on it are no longer offered for Matomo.
- "Check now" while a check run is going costs no minute: the next click is not refused.
- Anonymous viewers of a public Visitors > Uptime no longer see the feedback row, whose vote was refused for them.
- `getExternalSources` says no more than the screens: users without admin access get only the source that delivers,
  without its settings page; anonymous users get an error.
- The setting "Tracker address" refuses an address with a user name or password, which could never be checked, and its
  message names what is not allowed (a user name, a password, ? or #).
- An outage that was open ends at its last failing check when the address check refuses the address from then on (for
  example when its name moved to a private address); before, it read ongoing for good.
- The daily summary reads the checks one address at a time, so it needs far less memory on instances with many
  addresses checked every minute.
- Each check run reads the past hour's checks only in the first minutes after the hour ended, and then only the current
  hour; "Check now" of a website summarizes only that website's addresses. This halves the reads of a run with a
  per-minute cron.
- The index of the measured tracking requests holds what their summaries read, so the database no longer looks up each
  request's row (the update rebuilds it in a moment; the requests are kept two days).
- A week, month or year that contains today reads today's measured tracking requests once after each check run; later
  views reuse the result instead of reading them again.
- Screens side by side (a dashboard with Visitors > Uptime and its widgets) send an identical request only once while it
  is under way.
- The tip line and the dashboard card react only when such a line or card is added to the page, instead of on every
  change of a Matomo page; the Feinwerk Connector's install page reads only the connector's own files and offers the
  install when its plugin.json cannot be read.
- German, French, Spanish and Italian messages quote names in their own quotation marks („…“, « … », «…»).
- When Matomo's address of a website becomes one that another check target of the website already checks (its address
  set by hand), it is not checked a second time.
- Adding an address that a check target of the website already checks (for example one repaired by the update to
  5.11.0) changes that target instead of adding a second one.

## 5.11.0

- The limit line in the tracker row is solid over the hours or days that were slow, so they stand out at once; in a
  year a small mark under the row shows each slow day.
- In a week, month or year the start of an outage in the list leads to its day.
- A click on a day stays on the page and keeps a chosen segment; a new tab opens it as before.
- After an address was changed or added in the check targets (on Visitors > Uptime, in the website widget and on the
  administration page) it is checked at once. When that is not possible at the moment (a check ran less than a minute
  ago, or one is running), the next check takes it; on Visitors > Uptime and in the widget a line says so.
- "Change the address" at an address set by hand that works only with https opens the check targets also from the
  website widget.
- A week or month in which a day was slow only by its median (with few tracking requests per hour no hour counts as
  slow) counts that day under the tracker's median.
- The alert of a slow tracker in Feinwerk Sentinel names times from 10 seconds on in seconds ("24.8 s") and the limit
  as it is set.
- An address with "&" or an apostrophe that was set by hand in the check targets is stored and checked exactly as typed.
  Before, the check asked for a slightly different address (`?step=2&amp;lang=en`); the update corrects addresses
  stored that way once. A website's main address with "&" is checked as typed too.
- An address saved while a check is running no longer gets the result of the old address, and no outage opens for it
  because of the old one; the new address is checked on its own.
- On phones the check targets show Save and Cancel of an address being changed, not only its field.

## 5.10.0

- A click on a day in the strips of a week, month or year opens that day, also from the keyboard with Enter. On a touch
  screen a tap shows the day's values with a link to that day.
- A day older than 90 days, whose hourly values are no longer kept, shows the values of the whole day instead of "not
  measured". A period that began more than 90 days ago is read from the values of its days as a whole, also when some
  of its hours are still there: this holds for `getTimeline` (UTC days, one cell for a single day), `getUptime` and
  `getResponseTimes`.
- `getUptime` and `getResponseTimes` return no values for a newer period in which nothing was measured. In time zones far
  from UTC they could return those of a neighbouring UTC day.
- While the tracker had slow hours in the period shown, a thin dashed line marks the limit in the tracker row, named in
  the legend.
- The answer at the top of Visitors > Uptime ("Everything reachable") is larger, as the headline of the page. On a past
  day, while something is down now, the hints and the tracker's last hour stand on a line of their own.
- The administration page shows beside a website's state how many of its addresses have a hint, with a link to the
  website's page. `getSitesOverview` returns the number as `hints`.
- Times from 10 seconds on are shown in seconds ("24.8 s").
- An address set by hand that works only with https has a link too: it opens the check targets with the https address
  filled in, ready to save.
- The address field in the check targets takes the whole width, so a long address is easier to read and change.
- The strips of a year name their days as UTC days where they are not the website's own days.

## 5.9.0

- An address of which one IP address does not work (a certificate error or no usable answer over IPv6, for example,
  while IPv4 works) no longer counts as down when another of its IP addresses works. Once two checks in a row found
  such an address, a hint under it says so and names IPv4 or IPv6. This holds for websites and for Matomo's own
  addresses. With Feinwerk Sentinel the hint appears as a note under the new check "One IP address does not work"
  (U05), without an alert. Visitors whose device uses the broken address still do not reach the page, so please
  correct it; the README names what the check can and cannot tell.
- A website whose URL in Matomo starts with http but that works only with https (http answers with an error such as
  404) counts as up, with a hint; administrators of the website get a link to change the URL. Its certificate is
  checked from now on, so a warning about its expiry can appear.
- The page of a past day, week or month answers for that period: the tracker's last hour is named in the line "Now"
  instead of a key figure above. That line also counts the hints, with a link to today.
- "12 hours above 1,000 ms" under the tracker's median now counts the slow hours of weeks and months too, also when
  the median of the whole day was fine; each day names its slow hours in its tooltip. Periods with days older than 90
  days, whose hourly values are gone, count the days instead: those with slow hours, and of the older days those with
  a slow median. `getResponseTimes` returns the slow hours of each day as `slowHours`.
- The widget "Uptime: Matomo" takes less height in narrow dashboard columns: the words of each figure flow under its
  value.
- When a change of the check targets is saved but the list cannot be refreshed, the panel says exactly that.
- New websites and Tag Manager containers are checked from the first run of the next hour on, also when Matomo's
  hourly tasks run a little earlier than the hour before. A deleted address of Matomo comes back as the default with
  the next check. Matomo's own addresses are always made from the address Matomo has stored for itself.
- With a proxy: an outage ends at its last failed check when the website's name can no longer be looked up on the
  Matomo server, instead of growing. A `no_proxy` in PHP's environment no longer sends checks around Matomo's proxy.
- The filled buttons have a colour with enough contrast for their text, in light and dark mode.
- After a failed activation of the connector, its page shows the real state and offers to activate it.
- French: a colon, semicolon, question mark or exclamation mark no longer starts a line.

## 5.8.2

- Websites are no longer reported down with "TLS certificate error" on Matomo servers whose own domain has a wildcard
  DNS record. The server's name lookups could complete a website's name with the server's own domain and take the
  wildcard's address for it, for example an IPv6 address for a website that has only IPv4. The checks now recognise
  the wildcard's addresses and keep only the addresses a website really has, and a domain that no longer exists reads
  "address not found (DNS)" again, where it could read as a certificate error or, for an http address, even as up.

## 5.8.1

- Security: when Matomo sends its requests through a proxy (`[proxy]` in the configuration), every check now goes only
  to an address the Matomo server has looked up and checked itself: the proxy gets a tunnel to that address, for http
  addresses too, and never a name to look up on its own. An address the Matomo server cannot look up is not sent and
  reads "not checkable", not an outage. The proxy must allow tunnels to the ports checked (usually 80 and 443).
  Through a proxy, an http address whose server cannot be reached now reads "not checkable" (proxy error) instead of an
  outage, as https addresses did before, since the proxy refuses the tunnel and the website itself never answers. A
  proxy that refuses tunnels to port 80 (the default of some proxies, for example Squid) makes every http address "not
  checkable" after the update: allow port 80 for tunnels there, or store the websites' https addresses.
- Single sign-on: a login host saved in the setting "Login host for single sign-on" counts from the next check on.
  Before, the interface could be reported as "unexpected content" for up to two hours after saving, while Matomo's
  login page forwarded to the sign-in page of the identity provider (for example Microsoft Entra ID). The login host
  now also counts when the interface address was changed by hand.
- A changed setting "Tracker address" or another login plugin also counts from the next check on. New websites, Tag
  Manager containers and a changed Matomo address come with the hourly update of the addresses, which an hourly run
  that comes a few seconds early no longer skips.

## 5.8.0

- Visitors > Uptime: under the median of the tracker's processing time a line in the warning colour says how long the
  tracker was slow in the period shown, for example "12 hours above 1,000 ms" for a day or "3 days above 1,000 ms" for a
  week, month or year. An hour or day counts when its median is above the setting "Slow tracker from (ms)" and at least
  20 tracking requests were measured in it. The API method `getResponseTimes` names this for each hour or day (`slow`).
- The widget "Uptime: Matomo" in a narrow dashboard column (below about 400 pixels) shows its key figures as short rows,
  like Matomo's sparkline rows; the figures take about a third less height, so the strip and the addresses start higher
  up.
- For super users the limit named under a slow tracker figure links to the setting "Slow tracker from (ms)".
- Visitors > Uptime without the tracker's row (for example for anonymous visitors): the times between the two ends of
  the time axis are named under the last strip, as under the tracker's row.
- The note under a slow tracker figure says "above the limit of 1,000 ms" instead of "above your limit": the limit is a
  setting that most readers did not set themselves. The API method `getStatus` names the limit (`processing.limitMs`)
  and whether the last hour counts as slow (`processing.slow`); the key figure and Feinwerk Sentinel's check of the
  tracker use the same rule.
- The time axis on phones and in narrow columns: four days keep all four labels; a long period names no month right
  before the end label of the same month ("Dec" next to "Dec 31"); the two ends of a week sit under their days like the
  days between them.
- The panel "Check targets" says when its addresses could not be loaded, with "Try again", and offers the form to add
  an address only once the list has loaded. Deleting an address asks with "Cancel" first and focused, so Enter never
  deletes by accident; the question is in the normal text colour, and the address field is as high as its buttons.
- A status text in a narrow dashboard column wraps at its spaces, never inside a word or a number. A status that does
  not fit beside the figures even when wrapped takes its own line, so nothing is cut off.

## 5.7.0

- Visitors > Uptime: the time axis under the tracker's processing time names times between its two ends: 6, 12 and 18
  o'clock of a day, each day of a week, the 8th, 15th and 22nd of a month, the months of a year, and fitting ones for a
  range of days. On phones and in narrow dashboard columns every second one. So the time of an outage or a slow hour can be
  read without pointing at it.
- The bars of the tracker's processing time show how slow a lasting slowdown is: only single hours or days far above the
  others continue above the small gap. Before, half a day twenty times slower looked only a little higher than usual. One
  slow hour still does not flatten the others.
- The key figure "Tracker processing time" of Visitors > Uptime and of the widget "Uptime: Matomo" has the warning colour
  when the median of the last hour is above the setting "Slow tracker from (ms)" and at least 20 tracking requests were
  measured in that hour; the limit is named under it.
- Buttons such as "Copy", "Show more", "Try again" and those of the check targets have a frame, so they can be told
  from text.

## 5.6.0

- Visitors > Uptime shows the tracker's processing time hour by hour, and day by day in weeks, months and longer
  periods: a row of bars under the uptime strips, in the same columns, so a slow hour and an outage line up. A bar is the
  median of the tracking requests measured in that hour or day, the thin line above it what 95 % of them stayed below, and
  the highest median is written above its bar. By mouse, keyboard and screen reader each bar names its time span, median,
  95 % value, maximum and number of requests. One slow hour does not flatten the others.
- A day's median and 95 % value of the tracker's processing time are now those of all tracking requests measured that
  day. Before, every hour of the day counted the same, so a day with a few busy hours could read much faster than most of
  its requests were. The update computes the days of the last 90 days once anew from their hours, each weighted by its
  requests; these older days are an approximation, because the single tracking requests measured are kept for two days.
- Without tracking requests in the period the row shows the response times of the tracker endpoint's checks and says so.
- The key figure "Tracker processing time" of Visitors > Uptime also has a value when no tracking request was measured
  in the last hour: the median of the hours or days shown, named as that. Its line without axis is gone, the row
  replaces it; the strips and the row share one time axis.
- API: `getResponseTimes` has the optional parameter `grain` (`hour`, `day`, or `timeline` for the hours or days
  `getTimeline` shows for the same period), and with it each point says how many of its checks succeeded
  (`upSamples`); without it the answer is as before.
- Visitors > Uptime: while no system cron runs the checks more often than hourly, super users read one quiet line under
  the answer that the checks run at most hourly, with a link to the cron line under Administration > Diagnostic >
  Uptime Monitor. When addresses show "no recent check", the line names the missing cron for checks every minute as the likely
  reason.
- Matomo's System Check (Administration > Diagnostic > System Check) lists "Uptime Monitor: no cron for checks every
  minute" with the cron line to add, as information and never as a warning, while no system cron runs the checks more
  often than hourly.
- API: `getStatus` tells super users whether a system cron runs the checks more often than hourly, when the check
  command last ran, the spacing of the checks and the cron line to add (`cron`).
- The tracker's processing time is complete when the checks run less often than every hour, for example with Matomo's
  scheduled tasks every few hours or once a day, or after a pause of the cron, such as a weekend: each run now counts
  every hour since the run before, up to 13 days back. Before, it counted only the last two hours, and the hour of the
  run before kept the value of its first minutes.
- With more than 100 websites the admin page lists all of them, with more than 100 outages "Show more" reaches the last
  one, and a year shows every day: Matomo had cut these lists after 100 rows. API clients ask for all rows with
  `filter_limit=-1`; the descriptions of the API now say so.
- Visitors > Uptime: the certificate figure names a host only when every address has that host, for viewers too, and
  "Measurements start on" names the year when it is not the one of the period shown.
- The cron line (Administration > Diagnostic > Uptime Monitor) can be copied as it is also when Matomo's path has spaces,
  percent signs or other special characters.
- A Matomo whose address is stored with international characters (such as https://müller.example) no longer reads as not
  reachable when its interface redirects and the redirect names the ASCII form of the same host.
- A redirect to an address of more than 8192 characters is no longer followed.
- The setting "Slow tracker from (ms)" and Sentinel's check "Slow tracker" say which time counts: the processing time of
  tracking requests, or the response time of the tracker endpoint when fewer than 20 were measured in the last hour. Only
  the texts are new.

## 5.5.0

- Checks also run on servers without PHP's curl extension, and where php.ini disables both `curl_exec` and
  `curl_multi_exec`: they then go out through PHP's own network functions, one after the other, with the same checks
  of certificates, redirects and private addresses (HTTPS addresses there need PHP's openssl extension). Before, every
  address read "not checkable" on such servers. Administration > Diagnostic > Uptime Monitor says to super users
  when the checks run one after the other, and `getStatus` names the way (`transport`).

## 5.4.0

- When Matomo's internet features are switched off (`enable_internet_features = 0` in `[General]`), the checks send
  nothing and every address reads "not checkable" with the reason; Visitors > Uptime and Administration > Diagnostic >
  Uptime Monitor name the setting to super users, everyone else reads that the checks are switched off. Instances with
  this setting are no longer checked after the update; to keep checking, set `checkWithInternetFeaturesOff = 1` in
  `[FeinwerkUptimeMonitor]` of `config/config.ini.php` (Visitors > Uptime and the admin page have the line to copy).
- An outage that was open when the checks stopped sending (Matomo's internet features switched off, PHP functions
  missing) ends at its last failed check instead of staying open.
- Certificates are verified with the CA file that comes with Matomo, as Matomo's own requests do, so HTTPS addresses
  are also checked on servers whose own trust store is missing or outdated. Intranet certificates that only the
  server's own trust store knows, from an internal CA or self-signed, keep working.
- Through Matomo's proxy, a local name server that does not answer no longer makes every address read as a DNS failure.
- When Matomo's address is stored with http and the server redirects it to https, the tracker endpoint, the JavaScript
  tracker and the Tag Manager containers follow that redirect instead of reading "unexpected redirect", and the admin
  page says what to set.
- Website addresses with ß (such as straße.de) are checked under their own domain, as browsers open them, and no
  longer under the spelling with ss (strasse.de), which can be another domain.
- Website addresses with umlauts and other common accented letters are checked on servers without PHP's intl
  extension too; other characters there read "not checkable" with the reason, and super users read what to install.
- Addresses with international characters are shown as entered, with their ASCII form in the tooltip.
- Visitors > Uptime: when the server's PHP cannot send the checks, super users read which PHP functions are missing and
  what to do, as on the admin page; a missing curl extension is named as such on both.
- Results for which nothing could be sent (Matomo's internet features off, PHP functions missing) no longer read as a
  recent check on Visitors > Uptime, in the widgets and in the admin page's last check, and a certificate date that no
  check confirmed no longer reads as expired. The check button is hidden while Matomo's internet features are off.
- The strip and the uptime figures of a week or a month with a clock change, such as October in Europe, follow the
  website's own days, also when the change falls on the week's last day; on the day the clocks go back, the hour that
  comes twice names its time zone (such as "2:00 AM GMT+2" and "2:00 AM GMT+1").
- Days in time zones with half or quarter hours, such as India or Nepal, show one cell per local hour and count only
  their own hours in their uptime.
- On servers with a libcurl older than 7.59, addresses with both IPv4 and IPv6 records no longer read as a DNS failure.
- Visitors > Uptime: addresses the server cannot check because its PHP disables functions, or because Matomo's internet
  features are off, no longer show the general reasons and the link to allow private addresses.
- Visitors > Uptime: the answer lists red lines before amber ones.
- Visitors > Uptime: on a past day, addresses that cannot be checked now are counted in the muted "Now" line (such as
  "Now: Matomo reachable, 1 address not checkable"); the line about them under the table shows for today only. An
  address without measurements on that day reads "Not measured".
- Visitors > Uptime with results checked from outside: when the Matomo server cannot check addresses for one reason,
  the reason is named once, in the answer or in the line under the table, instead of in every row.
- The Copy buttons name the line they copy for screen readers and announce when it is copied.
- API: `getStatus` names `internetFeaturesOff` and, for super users, `curlExtensionMissing`; results can carry the notes
  `internet_off`, `https_redirect` and `needs_intl`; `getTimeline` returns `end`, the end of its last cell;
  `detectTargets` says why the main page could not be read
  (`readError`), and with `apply=1` it changes nothing then (`applied` is false).

## 5.3.3

- Addresses with international characters (such as ß or umlauts) are always fetched under exactly the name that was
  checked.

## 5.3.2

- The tracker endpoint counts as reachable when Matomo answers it with an empty page (some servers hide Matomo's note on
  matomo.php), instead of reporting unexpected content.

## 5.3.1

- Checks now also run on servers whose PHP has curl_multi_exec disabled; where outgoing requests are not allowed at
  all, the admin page says which PHP functions are missing instead of showing an error.
- Where PHP has sleep, set_time_limit or random_int disabled, the checks keep their results and tracking requests are
  never affected.
- API: a wrongly typed value, such as a list where a text is expected, is answered with HTTP 400 naming the parameter
  instead of an error.

## 5.3.0

- Administration > Diagnostic > Uptime Monitor: a long status wraps onto a second line, so the column Last check stays
  in view on narrower screens.
- "Too large to check (over 4 MB)" no longer breaks inside the brackets.

## 5.2.0

- An address the Matomo server does not check, such as 192.168.1.10 or 127.0.0.1 while private addresses are not
  allowed in the settings, reads "Not checkable from this server" as soon as it is set, on Visitors > Uptime, in the
  dashboard widgets and on Administration > Diagnostic > Uptime Monitor, instead of "Not checked yet" until the next
  check. The API method `getStatus` says so for each address as `serverRefuses`.
- On a past day the answer names the addresses of an outage in the same order as the outage list ("Matomo:
  Interface, Tracker endpoint, and JavaScript tracker").
- French: a colon, semicolon, question mark or exclamation mark no longer starts a new line on its own.

## 5.1.5

- Visitors > Uptime today: a line that names an address that is not reachable is red, also when the other addresses
  of its group answer ("Matomo: Tag Manager container Ab12Cd34 not reachable"), as the "Now" line of a past day.
  A line that counts partly reachable addresses ("Matomo: 2 of 4 addresses not reachable") is amber, today and on a
  past day; when a group does not answer at all, its line stays red.
- The outage list: outages of several addresses of Matomo (or of the website) at the same time are one row that
  names them, "Matomo: Interface, Tracker endpoint, and JavaScript tracker". On a past day or a longer period each
  row's duration is its part inside it, with the whole length when that is longer ("30 min of 1 h"); on phones the
  list follows the same rows.
- A Tag Manager container larger than 4 MB reads "Too large to check (over 4 MB)" in its row, and when only such
  containers cannot be checked, the note under the list no longer says "from this server".
- A day or period without any measurement is one line, without empty hour strips, addresses or outage list. Before
  the first measurement it names the day the measurements start, with a link to it ("Nov 21: not measured.
  Measurements start on Nov 23"). The API's `getTimeline` gives that moment as `firstMeasured`.
- Shorter texts: the answer line of a past day names Matomo once before its addresses ("Matomo: JavaScript tracker,
  Interface, and Tracker endpoint"); durations read "1 h 30 min" instead of "1.5 h"; a number and its unit stay
  together on one line.
- Administration > Diagnostic > Uptime Monitor shows a certificate that expires soon in the warning colour and one
  that expires within 3 days, or has expired, in red, as the uptime page and the widgets do. The API's
  `getSitesOverview` gives its level as `certificateLevel`.
- On a past day Visitors > Uptime first answers for that day ("Nov 24: no outage", or how many outages, how long and
  where), with the measured share when less than 95 % of the time was measured; the current state follows in one
  muted line ("Now: Everything reachable, checked 4 minutes ago"). When something is not reachable right now, the
  "Now" line comes first and in full, with its dot, since when and why and the address that fails, and the day follows;
  a finished outage of that day shows in the warning colour, not in red. Longer periods answer for "In this period".
- The totals of a day or period count only the part of each outage inside it (an outage from 23:30 to 00:30 counts
  30 minutes on each day), and outages of several addresses at the same time count once, with their real length.
  The API's outages name that part: `startInPeriod` and `durationInPeriodSeconds` in `getIncidents`.
- On a past day the dots of the addresses follow that day's uptime (reachable, partly reachable, not measured) and the
  Response column, which only knows the latest answer, is left out.
- On phones and in narrow dashboard columns the outages are a list like the addresses: start and duration first, then
  what failed and why.
- In the narrow address list and in the dashboard widgets, response time, uptime and certificate stay together on the
  right and move to the next line as a whole under a long address. When all addresses of a group share one
  certificate, its heading names it once ("Certificate 63 days"); in the widgets the certificate figure does, with
  the host it belongs to. Differing certificates are named in each row ("Certificate 41 days").
- The dashboard widgets show the measured share under their uptime only when less than 95 % of the time was measured
  (always as the number's tooltip), as the hour strips do.
- Administration > Diagnostic > Uptime Monitor on phones: one block per website, its name with the edit button, its
  status, then certificate and last check.
- The group headings Matomo and This website look the same in the table and in the narrow list, and the measured share
  wraps evenly in narrow columns.
- On a dashboard the tip card of Feinwerk Plugins always sits in the same widget: the big Uptime widget when it is
  there, else the first of the small ones. It moves along when that widget is minimised or restored, never shows
  twice, and also shows while a widget loads or after a failed load.
- A Tag Manager container larger than 4 MB whose version the check cannot read in its first 4 MB no longer counts as
  current or as outdated by mistake: it shows as not checkable, with its own reason under "Why?" (the file is larger
  than 4 MB and cannot be read whole), without the firewall text or the link to private addresses. In the API
  (`getStatus`) such a result carries the note `too_large`.
- Notes inside cards (what cannot be checked, the check's answer, "Nothing was measured") show in the muted colour as
  intended; Matomo coloured them as normal text. In light and dark mode.
- Smaller things: on phones the website names on Administration > Diagnostic > Uptime Monitor look like the table's
  links; French "Conteneur Tag Manager du site ...", with own words for several websites in all languages; in the
  small widgets no empty band under the response time line; at full width the measured share at the end of an hour
  strip stays on one line. Lists are announced as lists by screen readers.

## 5.1.4

- In a narrow dashboard column and on phones, Visitors > Uptime lists the addresses like the dashboard widgets, under
  the headings Matomo and This website, instead of a table that had to cut its columns.
- The end of each hour strip shows the uptime alone; the measured share appears only when less than 95 % of the time
  was measured (always as the number's tooltip).
- On Administration > Diagnostic > Uptime Monitor the words "Sentinel's settings" in the alerts note are the link to
  them.
- The values in the narrow list say what they are for screen readers, and the certificate names itself on hover.
- On a past day the answer line gives the date of a running outage's start ("since Nov 25, 10:06 PM"), not the clock
  alone, and "HTTP-Status 403" stays whole in the outage list and the widgets.

## 5.1.3

- The uptime page on a dashboard (widget "Uptime" from Visitors) keeps its margins: its figures, hour strips and
  tables no longer touch the edges of the widget. In a narrow dashboard column, as in Matomo's default three columns,
  the page and the widgets take their phone layout.
- "Check now" and "Edit check targets" are two small icons next to "checked 3 minutes ago", with their names as
  tooltips; while a check runs the reload icon turns and the line says so.
- Visitors > Uptime shows the uptime of Matomo and of the website at the end of each hour strip, with the measured
  share; the figures above keep the tracker's processing time and the certificate.
- On phones the figures stand in two columns, addresses wrap after their dots and slashes instead of inside a word,
  and "HTTP-Status 403" stays on one line.
- Administration > Diagnostic > Uptime Monitor links Feinwerk Sentinel's settings for the whole instance (from Sentinel
  5.4.0 on its own page, tab "Whole instance").
- Tips from Feinwerk: the campaigns tip offers the free plugin Feinwerk Campaign Manager; with Campaign Manager
  installed it opens its campaign overview, and once it is connected, or switched off, that tip no longer shows. On a narrow line the connector tip uses a
  short link text. The Feinwerk Connector installer keeps its progress label inside the button on phones.

## 5.1.2

- Tag Manager containers are listed and counted with Matomo, not with the website: Matomo serves their files, so a
  container that cannot be loaded is a Matomo problem. The website's uptime now counts only its own addresses and its
  tracking proxy. On Administration > Diagnostic > Uptime Monitor the Matomo row names the websites whose container is
  not reachable. The alarm stays with the website (Feinwerk Sentinel check U02), so the "Uptime: Website" widget names
  a container of the website that is not reachable in one line, without changing its figures.
- "Why?" next to addresses that cannot be checked also names a password or a block on automated requests; the link to
  allow private addresses no longer shows when they are already allowed.
- API: getTimeline takes `group` (all, matomo or website); getSitesOverview gives `containersDown` in Matomo's row.

## 5.1.1

- Administration > Diagnostic > Uptime Monitor sums up the websites that cannot be checked from the Matomo server in
  one line below the list (up to three by name), with the reason on demand and the link to allow private addresses;
  "Show" brings them back at the end of the list, edit button included.
- On phones the outage list keeps three columns: the duration stands under the start, so the cause stays readable.
- With a Feinwerk Sentinel older than 5.0.0 the alerts stay off and the admin page names its version and links to the
  plugin list for the update, instead of promising alerts that would not come.
- The note on addresses that cannot be checked reads more smoothly in English and French; the Spanish texts on Feinwerk
  Sentinel say "rastreador" like the rest of the plugin.

## 5.1.0

- Visitors > Uptime answers first: one line says whether Matomo and the website are reachable and when they were last
  checked, or which part has been unreachable since when and why. Below it the key figures (uptime of Matomo and of the
  website with the measured share, the tracker's processing time, the soonest certificate expiry).
- An hour strip for Matomo and for the website shows each hour of the day (each day of longer periods) as reachable,
  partly reachable, not reachable or not measured; hover or focus a cell for its time, uptime and measured share.
- Matomo and the website share one table with a group for each; a group without checked addresses stays with its note.
- Addresses that cannot be checked from the Matomo server are summed up in one line, with the reason on demand and,
  for super users, the link to allow private addresses.
- The outage list says how many outages the period has ("20 of 57") and shows more on request.
- "Checked 3 minutes ago" stays current while the page is open.
- The dashboard widgets start with the state, show the figures and a small hour strip, and when something is down list
  only the failing addresses with a link to the uptime page.
- A live demo on the Matomo Marketplace and in the store: https://demo.feinwerk.io/demo/uptime-monitor
- Administration > Diagnostic > Uptime Monitor shows checks and alerts as status rows, like Matomo's system check: a
  running system cron is confirmed in one line, the cron line appears only while it is missing, and a missing Feinwerk
  Sentinel is named with a link.
- The panel for check targets puts found addresses first, shows each address large with its kind and source, edits
  and removes with icons, checks the address as you type and closes with "Done" (every change saves at once).
- On a dashboard, admins see one small card with a tip on another Feinwerk offer under the uptime widgets; "x" hides it
  for 30 days and `promotions = 0` switches it off, as for the tip line.
- The tip line shows its sentence only when it fits whole; the Feinwerk Connector installer tells screen readers what
  happens after the click.

## 5.0.2

- No more false outage of the interface on Matomo instances with many plugins: Matomo's login page is read to the
  end (it can be larger than 256 KB), and so are Tag Manager containers.
- Times on the uptime screens follow the website's timezone.

## 5.0.1

- An address that cannot be checked from the Matomo server now says why right under its list (super users get the
  link to the settings), not only in a tooltip.
- The panel's title names the website; errors of the panel and of Check now appear once, in place, in your language.
- Administration > Diagnostic > Uptime Monitor: the edit button sits next to the website's name, and the last check
  reads "3 minutes ago" (the exact time on hover).
- The outage list says when it shows only the most recent ones and leaves out the "Checked from" column (all checks run
  from the Matomo server).
- Small fixes on phones and in the widgets; Uptime moved further down in the Visitors menu, so Real-time and Real-time Map
  stay together.
- The note who can install the Feinwerk Connector reads the same in every language.
- Listed on the Matomo Marketplace: plugin page with screenshots and frequently asked questions.

## 5.0.0

First version, for Matomo 5 and Matomo 6.

- Visitors > Uptime shows whether Matomo itself and the website are reachable, checked from the Matomo server: the
  Matomo interface, the tracker endpoint, the JavaScript tracker, the website's addresses, its published Tag Manager
  containers and a tracking proxy. The checks of Matomo, the containers and the proxy also look at the content, so an
  error page that answers "200" still counts as an outage.
- Uptime always comes with how much of the period was measured: time without any check counts as not measured, never
  as reachable. Addresses the Matomo server cannot reach itself show as "not checkable from this server".
- The tracker's response time: how long Matomo needs for real tracking requests, measured on a small sample of the
  requests themselves with no test visits (`tracker_timing_sample` in `[FeinwerkUptimeMonitor]`, 0 switches it off).
- Outages with start, duration and cause, the expiry of every TLS certificate, the response times per hour.
- A tracking proxy on the website's own address is found once a day and adopted; a renamed tracker is shown to super
  users as a suggestion. Every address can be changed by hand; Matomo's own addresses only by super users.
- Checks once an hour with Matomo's scheduled tasks, or every minute with the cron line shown under Administration >
  Diagnostic > Uptime Monitor.
- With Feinwerk Sentinel installed: alerts by e-mail, Slack or Teams when Matomo or a website is down, a certificate
  expires or the tracker is slow, and a note in Sentinel's no-visits alarm when the website is down.
- Dashboard widgets "Uptime: Matomo" and "Uptime: Website", an overview of all websites for super users, an API method
  for every function.
- Under the uptime page, one click tells us whether it shows Matomo and your website correctly; `feedback = 0` in
  `[FeinwerkUptimeMonitor]` switches the question off.
- Below it, admins and super users see one short line with a tip on another Feinwerk offer; `promotions = 0` switches
  the tips off. Super users without the Feinwerk Connector find "Install Feinwerk Connector" under Administration,
  Feinwerk Plugins (`connector_installer = 0` hides it).
- Light and dark mode, in English, German, French, Spanish and Italian.
