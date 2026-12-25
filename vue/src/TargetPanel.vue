<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Side panel: the check targets of one website (idSite 0: Matomo's own), to change an address,
  switch a target off and on, add another address or a tracking proxy, remove a target set by hand,
  and adopt what was found on the website. The address is text; the switch is its own control with
  its own name ("Check <address>") and a small On/Off next to it, so a click on the address never
  switches a check off. Each row has its own form: an address typed there stays until it is saved or
  left there, whatever else is saved, opened or left meanwhile. The button at the foot saves
  every address typed in the rows and to be added, then it closes the panel, unless more was typed
  by then. "Add" and Enter in a field save that one alone and keep the panel open, so several
  can be added in a row. Only an address that is added or adopted in the place of the row's closes
  its form. Escape first leaves an open removal, then an open change, then closes the panel; an
  error shows next to what caused it.
-->
<template>
  <div
    class="fwum-panel-backdrop"
    @click.self="close"
  >
    <div
      ref="panel"
      class="fwum-panel"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      tabindex="-1"
    >
      <div class="fwum-panel__head">
        <h2
          :id="titleId"
          class="fwum-panel__title"
        >{{ siteName ? translate('FeinwerkUptimeMonitor_UiTargetsTitleOf', siteName)
          : translate('FeinwerkUptimeMonitor_UiTargetsTitle') }}</h2>
        <button
          type="button"
          class="fwum-panel__close"
          :aria-label="translate('FeinwerkUptimeMonitor_UiClose')"
          :title="translate('FeinwerkUptimeMonitor_UiClose')"
          @click="close"
        >&times;</button>
      </div>

      <div class="fwum-panel__body">
        <!-- why nothing is found on the website while no check is sent -->
        <p
          v-if="notice"
          class="fwum-muted fwum-panel__notice"
        >{{ notice }}</p>
        <p
          v-if="loading"
          class="fwum-muted"
          aria-busy="true"
        >{{ translate('FeinwerkUptimeMonitor_UiLoading') }}</p>
        <div
          v-else-if="loadFailed"
          class="fwum-panel__failed"
          role="alert"
        >
          <p class="fwum-inline-error">
            <!-- a change was saved, and only its new state is missing -->
            {{ translate(changeSaved ? 'FeinwerkUptimeMonitor_UiTargetsRefreshFailed'
              : 'FeinwerkUptimeMonitor_UiTargetsLoadFailed') }}
          </p>
          <button
            ref="retry"
            type="button"
            class="btn btn-outline"
            @click="retry"
          >{{ translate('FeinwerkUptimeMonitor_UiRetry') }}</button>
        </div>
        <p
          v-if="topError"
          class="fwum-inline-error"
          role="alert"
        >{{ topError }}</p>

        <!-- what was found comes first, adopted with one click -->
        <section
          v-if="suggestions.length"
          class="fwum-suggestions"
        >
          <h3>{{ translate('FeinwerkUptimeMonitor_UiSuggestions') }}</h3>
          <ul>
            <li
              v-for="suggestion in suggestions"
              :key="suggestion.key + suggestion.url"
            >
              <span class="fwum-suggestions__kind">
                {{ kindLabel(suggestion.kind, suggestion.key) }}
              </span>
              <span class="fwum-suggestions__url">{{ suggestion.url }}</span>
              <button
                v-if="canAdopt(suggestion)"
                type="button"
                class="btn btn-outline btn-small"
                :disabled="busy"
                @click="adopt(suggestion)"
              >{{ translate('FeinwerkUptimeMonitor_UiAdopt') }}</button>
            </li>
          </ul>
        </section>

        <ul
          v-if="targets.length"
          class="fwum-edit-list"
        >
          <li
            v-for="target in targets"
            :key="target.targetKey"
            :data-fwum-key="target.targetKey"
          >
            <div class="fwum-edit-list__row">
              <!-- the state word is no span: Matomo draws "checkbox + span" as its own box -->
              <label class="fwum-edit-list__toggle">
                <input
                  type="checkbox"
                  data-fwum-focus="toggle"
                  :checked="target.enabled"
                  :disabled="busy"
                  :aria-label="translate('FeinwerkUptimeMonitor_UiCheckTarget', addressOf(target))"
                  @change="toggle(target, $event)"
                >
                <small aria-hidden="true">{{ translate(target.enabled
                  ? 'FeinwerkUptimeMonitor_UiOn' : 'FeinwerkUptimeMonitor_UiOff') }}</small>
              </label>
              <div
                class="fwum-edit-list__address"
                :class="{ 'is-off': !target.enabled }"
              >
                <span class="fwum-edit-list__url"><template
                  v-for="(part, p) in breakParts(addressOf(target))"
                  :key="p"
                >{{ part }}<wbr></template></span>
                <span class="fwum-muted">{{ joined(kindLabel(target.kind, target.targetKey),
                                                   sourceLabel(target.urlSource)) }}</span>
              </div>
              <span
                v-if="!drafts[target.targetKey] && removing !== target.targetKey"
                class="fwum-edit-list__actions"
              >
                <button
                  v-if="target.url !== null"
                  type="button"
                  class="btn-flat fwum-icon-only"
                  data-fwum-focus="change"
                  :title="translate('FeinwerkUptimeMonitor_UiChange')"
                  :aria-label="translate('FeinwerkUptimeMonitor_UiAnswerGroup',
                                         translate('FeinwerkUptimeMonitor_UiChange'),
                                         addressOf(target))"
                  @click="startEdit(target)"
                ><span
                  class="icon-edit"
                  aria-hidden="true"
                /></button>
                <button
                  v-if="target.urlSource !== 'default'"
                  type="button"
                  class="btn-flat fwum-icon-only"
                  :title="removeWord(target)"
                  :aria-label="translate('FeinwerkUptimeMonitor_UiAnswerGroup',
                                         removeWord(target), addressOf(target))"
                  :disabled="busy"
                  @click="startRemove(target)"
                ><span
                  class="icon-delete"
                  aria-hidden="true"
                /></button>
              </span>
            </div>
            <div
              v-if="drafts[target.targetKey]"
              class="fwum-edit-list__edit"
            >
              <input
                v-model="drafts[target.targetKey].url"
                type="url"
                class="browser-default fwum-input"
                data-fwum-focus="url"
                :aria-label="translate('FeinwerkUptimeMonitor_UiAnswerGroup',
                                       translate('FeinwerkUptimeMonitor_UiUrl'),
                                       addressOf(target))"
                :aria-invalid="isWrong(target.targetKey, draftError(target))"
                :aria-describedby="describedBy(target.targetKey, draftError(target))"
                @input="forget(target.targetKey)"
                @keydown.enter.prevent="saveUrl(target)"
              >
              <button
                type="button"
                class="btn-flat fwum-icon-only"
                :title="translate('FeinwerkUptimeMonitor_UiCancel')"
                :aria-label="translate('FeinwerkUptimeMonitor_UiAnswerGroup',
                                       translate('FeinwerkUptimeMonitor_UiCancel'),
                                       addressOf(target))"
                @click="cancel(target.targetKey)"
              ><span
                class="icon-close"
                aria-hidden="true"
              /></button>
              <!-- read out with the field, not while somebody types: no role -->
              <p
                v-if="draftError(target)"
                :id="errorId(target.targetKey)"
                class="fwum-inline-error"
              >{{ draftError(target) }}</p>
            </div>
            <div
              v-else-if="removing === target.targetKey"
              class="fwum-edit-list__confirm"
              role="group"
            >
              <!-- a reset names the address it goes back to first, as code -->
              <span><template
                v-for="(part, p) in removeQuestion(target)"
                :key="p"
              ><code v-if="part.code">{{ part.text }}</code><template
                v-else
              >{{ part.text }}</template></template></span>
              <!-- the safe choice first and with the focus: Enter never deletes by accident -->
              <button
                type="button"
                class="btn btn-outline btn-small"
                data-fwum-focus="confirm"
                @click="cancel(target.targetKey)"
              >{{ translate('FeinwerkUptimeMonitor_UiCancel') }}</button>
              <button
                type="button"
                class="btn btn-outline btn-small"
                data-fwum-focus="remove"
                :disabled="busy"
                @click="remove(target)"
              >{{ removeWord(target) }}</button>
            </div>
            <p
              v-if="errors[target.targetKey]"
              :id="answerId(target.targetKey)"
              class="fwum-inline-error"
              role="alert"
            >{{ errors[target.targetKey].text }}</p>
          </li>
        </ul>

        <!-- adding needs the list: not while it loads or could not be loaded -->
        <form
          v-if="idSite > 0 && !loading && !loadFailed"
          class="fwum-add"
          @submit.prevent="add"
        >
          <h3>{{ translate('FeinwerkUptimeMonitor_UiAdd') }}</h3>
          <div class="fwum-add__row">
            <select
              v-model="newKind"
              class="browser-default fwum-select"
              :aria-label="translate('FeinwerkUptimeMonitor_UiAddKind')"
              @change="forget('add')"
            >
              <option value="web">{{ translate('FeinwerkUptimeMonitor_UiAddWeb') }}</option>
              <option value="proxy">{{ translate('FeinwerkUptimeMonitor_UiKind_proxy') }}</option>
            </select>
            <input
              ref="newUrl"
              v-model="newUrl"
              type="url"
              class="browser-default fwum-input"
              placeholder="https://"
              :aria-label="translate('FeinwerkUptimeMonitor_UiUrl')"
              :aria-invalid="isWrong('add', newError)"
              :aria-describedby="describedBy('add', newError)"
              @input="forget('add')"
            >
            <button
              type="submit"
              class="btn btn-outline btn-small"
              :disabled="busy || refusal(newUrl, newKind) !== ''"
            >{{ translate('FeinwerkUptimeMonitor_UiAdd') }}</button>
          </div>
          <p
            v-if="newError"
            :id="errorId('add')"
            class="fwum-inline-error"
          >{{ newError }}</p>
          <p
            v-if="errors.add"
            :id="answerId('add')"
            class="fwum-inline-error"
            role="alert"
          >{{ errors.add.text }}</p>
        </form>
      </div>

      <!-- closes, and saves first what is typed and not saved yet: its words say so -->
      <div class="fwum-panel__foot">
        <button
          type="button"
          class="btn fwum-primary"
          :disabled="busy"
          @click="done"
        >{{ translate(doneKey) }}</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import { PanelOutcome, Suggestion, TargetRow } from './types';
import {
  apiMessage, breakParts, errorText, joined,
} from './format';
import { httpsOf } from './hints';
import { NO_ANSWER, withinLimit } from './timeLimit';

/** the longest address the API takes, in bytes */
const LONGEST = 2048;

/** the form of a row: what is typed, and the address it was opened with */
interface Draft {
  url: string;
  from: string;
}

/** something the panel saves */
interface Change {
  send(): Promise<unknown>;
  /** it sends an address, so a refusal is about that field */
  address?: true;
  /** it is saved: what follows from it, also where only the list tells so (settleLost) */
  saved(): void;
  /** the list, loaded after its answer was lost, shows it */
  shown(): boolean;
}

/**
 * why a change was not saved; lost: its answer was, so a list may tell otherwise (settleLost);
 * wrong: the address in its field is (isWrong)
 */
interface Refused {
  text: string;
  lost: boolean;
  wrong: boolean;
}

/** a change whose answer was lost, and where that is said */
interface Lost {
  change: Change;
  where: string;
}

export default defineComponent({
  props: {
    idSite: { type: Number, required: true },
    /** the website's name for the title ("Check targets: <name>") */
    siteName: { type: String, default: '' },
    /**
     * one muted line at the top while the checks send nothing (Matomo's internet features off),
     * which also leaves the suggestions empty; the opener picks the words
     */
    notice: { type: String, default: '' },
    /**
     * the key of an address that works only with https: its change opens with the https address
     * filled in, to be saved
     */
    edit: { type: String, default: '' },
    /**
     * the key of one of Matomo's own addresses set by hand (their keys are their kinds: tracker,
     * js): the panel opens at its reset question ("Use the setting again" on the admin page)
     */
    resetKey: { type: String, default: '' },
    /** counts the page's automatic first checks: the first one of all finds the addresses */
    found: { type: Number, default: 0 },
    /** a saved address is checked as soon as the panel is closed */
    checks: { type: Boolean, default: false },
  },
  emits: ['close'],
  data() {
    return {
      targets: [] as TargetRow[],
      suggestions: [] as Suggestion[],
      busy: false,
      loading: true,
      loadFailed: false,
      /** how many times the list was asked for: only the newest answer counts */
      loads: 0,
      /** the last change was saved, as its answer says */
      changeSaved: false,
      removing: '',
      changed: false,
      /**
       * why something was not saved, each at its place: the key of a target's row, 'add' for the
       * add row, '' for the top. It goes as soon as its field changes or its form is left
       */
      errors: {} as Record<string, Refused>,
      /** the changes whose answer was lost, until a list has come */
      lost: [] as Lost[],
      /** the change that is being saved (busy): resolves once it is answered, or the limit over */
      saving: null as Promise<unknown> | null,
      closed: false,
      /** the open forms, by the key of their row, the one opened last at the end */
      drafts: {} as Record<string, Draft>,
      /**
       * the page checks at once when the panel closes where an address was added that is there and
       * switched on by then: whether the list shows it, and whether a list came since ...
       */
      added: [] as { shown(): boolean; listed: boolean }[],
      /** ... and for a changed one that is switched on by then: their keys */
      changedKeys: [] as string[],
      /** the address whose change is still to be opened (edit), '' none or done */
      toEdit: this.edit,
      /** the address whose reset question is still to be opened (remove), '' none or done */
      toRemove: this.resetKey,
      newKind: 'web',
      newUrl: '',
      opener: null as HTMLElement | null,
      titleId: `fwum-panel-${Math.random().toString(36).slice(2, 8)}`,
      /** where the focus goes once the list is back after a change: [target key, control] */
      focusAfter: null as [string, string] | null,
      bodyOverflow: '',
    };
  },
  computed: {
    /** what is wrong with the address typed in the add row, '' nothing (or nothing typed yet) */
    newError(): string {
      return ['', 'https://'].includes(this.newUrl) ? '' : this.refusal(this.newUrl, this.newKind);
    },
    /**
     * the words of the button at the foot: "Done", and while something is typed and not saved
     * what it does with that; an address that is switched off is not checked
     */
    doneKey(): string {
      const changed = this.targets.filter((t) => this.isChanged(t));
      if (!changed.length && !this.adds()) {
        return 'FeinwerkUptimeMonitor_UiDone';
      }
      return this.checks && (this.adds() || changed.some((t) => t.enabled))
        ? 'FeinwerkUptimeMonitor_UiSaveAndCheck' : 'FeinwerkUptimeMonitor_UiSaveAndClose';
    },
    /** the error whose row is not there, or that has none: '' nothing */
    topError(): string {
      const key = Object.keys(this.errors).find((k) => (k === 'add' ? this.idSite <= 0
        : !this.targets.some((t) => t.targetKey === k)));
      return key === undefined ? '' : this.errors[key].text;
    },
  },
  watch: {
    found() {
      // a change that is being saved loads the list itself
      if (!this.busy) {
        this.load();
      }
    },
  },
  mounted() {
    this.opener = document.activeElement as HTMLElement | null;
    (this.$refs.panel as HTMLElement).focus();
    // on the document: a control that disappears (Change, Remove, Cancel) leaves the focus on the
    // body, where keys on the panel element would no longer arrive
    document.addEventListener('keydown', this.onKey);
    this.bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.load().then(() => {
      this.openEdit();
      this.openRemove();
    });
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKey);
    document.body.style.overflow = this.bodyOverflow;
  },
  methods: {
    translate,
    /** an address breaks after its dots and slashes, as the page's address labels do */
    breakParts,
    joined,
    /**
     * Loads the list, also after every change; resolves with whether it came. One that is late or
     * lost says nothing over the one asked for after it.
     */
    load(): Promise<boolean> {
      this.loads += 1;
      const run = this.loads;
      this.loadFailed = false;
      return withinLimit(api.targets(this.idSite)).catch(() => null).then((answer) => {
        if (run !== this.loads) {
          return false;
        }
        if (answer) {
          this.targets = answer.targets.filter((t) => t.kind !== 'processing');
          this.suggestions = answer.suggestions;
          this.added.forEach((address) => { address.listed = true; });
          this.settleLost();
        }
        this.loadFailed = !answer;
        this.loading = false;
        this.restoreFocus();
        return !!answer;
      });
    },
    /**
     * "Try again": the loading line instead of the failure, and no add form, until the list is
     * there; the focus waits on the panel, then goes to the list's first switch, or back to "Try
     * again" when it failed again. Not from a field or button it was put to meanwhile.
     */
    retry(): void {
      const panel = this.$refs.panel as HTMLElement;
      panel.focus();
      this.loading = true;
      this.load().then((loaded) => {
        this.$nextTick(() => {
          const next = loaded
            ? panel.querySelector<HTMLElement>('[data-fwum-focus="toggle"]')
            : this.$refs.retry as HTMLElement | undefined;
          const active = document.activeElement;
          if (next && (active === panel || !panel.contains(active))) {
            next.focus();
          }
          this.openEdit();
          this.openRemove();
        });
      });
    },
    /** once the list is there: the reset question the panel was opened for */
    openRemove(): void {
      // a list that could not be loaded keeps the question for "Try again"
      if (this.loadFailed) {
        return;
      }
      const target = this.targets.find((t) => t.targetKey === this.toRemove);
      this.toRemove = '';
      if (target && target.urlSource !== 'default') {
        this.startRemove(target);
      }
    },
    /** once the list is there: the change the panel was opened for, with the https address */
    openEdit(): void {
      const target = this.targets.find((t) => t.targetKey === this.toEdit);
      const url = target ? this.urlOf(target) : null;
      if (!target || !url) {
        return;
      }
      this.toEdit = '';
      this.startEdit(target);
      this.drafts[target.targetKey].url = httpsOf(url);
      this.showStart();
    },
    /** Moves the focus to a control of a target's row, or to the panel when that row is gone. */
    focusRow(key: string, control: string): void {
      this.$nextTick(() => {
        const panel = this.$refs.panel as HTMLElement | undefined;
        if (!panel) {
          return;
        }
        const row = Array.from(panel.querySelectorAll<HTMLElement>('[data-fwum-key]'))
          .find((li) => li.dataset.fwumKey === key);
        const target = row?.querySelector<HTMLElement>(`[data-fwum-focus="${control}"]`)
          || row?.querySelector<HTMLElement>('[data-fwum-focus="toggle"]');
        (target || panel).focus();
        // the whole row, not only the field: on a phone the field alone can end at the lower edge,
        // with what is wrong about it, or the buttons of a question, out of sight below it
        if (row && typeof row.scrollIntoView === 'function') {
          row.scrollIntoView({ block: 'nearest' });
        }
      });
    },
    /** Moves the focus to the field of the add row, with the sentence under it in sight. */
    focusAdd(): void {
      const field = this.$refs.newUrl as HTMLInputElement | undefined;
      if (field && field.form) {
        field.focus();
        field.form.scrollIntoView({ block: 'nearest' });
      }
    },
    /** a control of a target's row, or the add row's field ('add') */
    focusPlace(key: string, control: string): void {
      if (key === 'add') {
        this.focusAdd();
      } else {
        this.focusRow(key, control);
      }
    },
    /** somebody types: neither a late answer nor another row takes the focus from there */
    typing(): boolean {
      const active = document.activeElement;
      return active instanceof HTMLInputElement && active.type === 'url'
        && (this.$refs.panel as HTMLElement).contains(active);
    },
    restoreFocus(): void {
      const panel = this.$refs.panel as HTMLElement | undefined;
      if (panel && this.typing()) {
        this.focusAfter = null;
      } else if (this.focusAfter) {
        const [key, control] = this.focusAfter;
        this.focusAfter = null;
        this.focusPlace(key, control);
      } else if (panel && !panel.contains(document.activeElement)) {
        panel.focus();
      }
    },
    /** one of Matomo's own addresses set by hand goes back to what Matomo checks without it */
    isReset(target: TargetRow): boolean {
      return this.idSite <= 0 && ['ui', 'tracker', 'js'].includes(target.kind);
    },
    /** the trash's and the confirmation's word: Matomo's own addresses are reset, others deleted */
    removeWord(target: TargetRow): string {
      return translate(this.isReset(target) ? 'FeinwerkUptimeMonitor_UiReset'
        : 'FeinwerkUptimeMonitor_UiDelete');
    },
    /**
     * the question as pieces, code: the address shown as code. A reset leads with the address it
     * brings back (getTargets resetUrl) and where it comes from, the setting "Tracker address" or
     * Matomo's own, then when it is checked and that the history stays; a switched-off target
     * keeps off, so its address is used once it is switched on again. Without that address (it
     * could not be read) what holds in general
     */
    removeQuestion(target: TargetRow): Array<{ text: string; code: boolean }> {
      if (!this.isReset(target)) {
        return [{
          text: translate('FeinwerkUptimeMonitor_UiRemoveConfirm', target.url || ''), code: false,
        }];
      }
      if (target.resetUrl) {
        const key = `${target.resetFrom === 'setting' ? 'UiResetToSetting'
          : 'UiResetToMatomo'}${target.enabled ? '' : 'Off'}`;
        // the sentence around one marker, the address as code in its place
        const [before, after = ''] = translate(`FeinwerkUptimeMonitor_${key}`, '\u0001')
          .split('\u0001');
        return [
          { text: before, code: false },
          { text: target.resetUrl, code: true },
          { text: after, code: false },
        ].filter((part) => part.text !== '');
      }
      return [{
        text: translate(`FeinwerkUptimeMonitor_${target.kind === 'ui' ? 'UiResetConfirm'
          : 'UiResetConfirmTracker'}${target.enabled ? '' : 'Off'}`, target.url || ''),
        code: false,
      }];
    },
    startRemove(target: TargetRow): void {
      this.removing = target.targetKey;
      this.focusRow(target.targetKey, 'confirm');
    },
    /** leaves the question or the form of this row; the other rows keep theirs */
    cancel(key: string): void {
      if (this.removing !== key) {
        this.closeForm(key);
      } else {
        this.forget(key);
        this.removing = '';
        if (this.typing()) {
          return;
        }
      }
      this.focusRow(key, 'change');
    },
    /** a target's form goes, and with it why its address was not saved */
    closeForm(key: string): void {
      delete this.drafts[key];
      this.forget(key);
    },
    /** what was said there is old: another address is typed, or the form is left */
    forget(key: string): void {
      delete this.errors[key];
    },
    /**
     * Something is saved anew, for these places: of the errors only those at an address that is
     * still typed elsewhere stay
     */
    dropErrors(places: string[]): void {
      Object.keys(this.errors).forEach((key) => {
        const typed = key === 'add' ? this.adds() : !!this.drafts[key] && !!this.rowOf(key);
        if (!typed || places.includes(key)) {
          this.forget(key);
        }
      });
    },
    /** the row whose form Escape leaves: the one with the focus, else the one opened last */
    openForm(): string {
      const open = Object.keys(this.drafts).filter((key) => this.rowOf(key));
      const row = document.activeElement?.closest<HTMLElement>('[data-fwum-key]');
      const key = row?.dataset.fwumKey || '';
      return open.includes(key) ? key : open.pop() || '';
    },
    /** another address was typed than the one the form was opened with */
    isChanged(target: TargetRow): boolean {
      const draft = this.drafts[target.targetKey];
      return !!draft && draft.url.trim() !== draft.from;
    },
    /** what is wrong with the address typed in this target's form, '' nothing */
    draftError(target: TargetRow): string {
      const { url } = this.drafts[target.targetKey];
      return url === '' ? '' : this.refusal(url, target.kind);
    },
    /**
     * the field holds a wrong address: as it is typed (wrong), or as "Done" or the server said. Not
     * where its row says that something else did not work, or that a request failed
     */
    isWrong(key: string, wrong: string): boolean {
      return wrong !== '' || !!this.errors[key]?.wrong;
    },
    /** the id of the sentence under a target's field, or under that of the add row ('add') */
    errorId(key: string): string {
      return `${this.titleId}-${key}`;
    },
    /** the id of what the server said about it */
    answerId(key: string): string {
      return `${this.errorId(key)}-answer`;
    },
    /** the sentences a screen reader reads with the field; wrong: what is wrong as it is typed */
    describedBy(key: string, wrong: string): string | undefined {
      const ids = [wrong ? this.errorId(key) : '', this.errors[key] ? this.answerId(key) : ''];
      return ids.filter((id) => id).join(' ') || undefined;
    },
    /** something is typed in the add row */
    adds(): boolean {
      return this.newUrl.trim() !== '' && this.newUrl.trim() !== 'https://';
    },
    /**
     * "Done" never drops what was typed: a valid address in the add row or in the open forms is
     * saved first, an invalid one keeps the panel open with its message next to the field, and so
     * does what is typed on while they are saved. So one click tells everything that is wrong, here
     * or for the server. A form nobody typed in saves nothing: its row may show another address by
     * now.
     */
    done(): void {
      const typed = this.adds();
      // a website has one tracking proxy: one to add takes the place of the address in its form
      const added = (t: TargetRow) => typed && this.newKind === 'proxy' && t.kind === 'proxy';
      const changed = this.targets.filter((t) => this.isChanged(t) && !added(t));
      const wrong = changed.filter((t) => this.refusal(this.drafts[t.targetKey].url, t.kind))
        .map((t) => t.targetKey);
      // nothing is said at a field that was emptied, until now
      wrong.filter((key) => !this.drafts[key].url).forEach((key) => {
        this.errors[key] = {
          text: translate('FeinwerkUptimeMonitor_ErrorUrl'), lost: false, wrong: true,
        };
      });
      if (typed && this.refusal(this.newUrl, this.newKind)) {
        wrong.push('add');
      }
      // each with where its message shows
      const saves = changed.filter((t) => !wrong.includes(t.targetKey))
        .map((t): [Change, string] => [this.urlChange(t), t.targetKey]);
      if (typed && this.idSite > 0 && !wrong.includes('add')) {
        saves.push([this.addition(this.newKind, this.newUrl.trim()), 'add']);
      }
      // to the first one from the top that is not saved: it may be out of sight
      const places = [...changed.map((t) => t.targetKey), 'add'];
      const first = (left: string[]) => places.find((where) => left.includes(where)) || '';
      if (!saves.length) {
        if (wrong.length) {
          this.focusPlace(first(wrong), 'url');
        } else {
          this.close();
        }
        return;
      }
      this.busy = true;
      this.dropErrors(saves.map(([, where]) => where));
      const failures: { e: unknown; change: Change; where: string }[] = [];
      // every one is waited for, so the list asked for after a failure has the others
      this.saving = Promise.all(saves.map(([change, where]) => change.send().then(() => {
        this.changed = true;
        change.saved();
      }).catch((e: unknown) => {
        failures.push({ e, change, where });
      }))).then(() => {
        this.busy = false;
        if (!failures.length) {
          if (this.closed || !(this.adds() || this.targets.some((t) => this.isChanged(t)))) {
            this.close();
          } else {
            this.changeSaved = true;
            this.focusAfter = wrong.length ? [first(wrong), 'url'] : null;
            this.load();
          }
          return;
        }
        failures.forEach(({ e, change, where }) => this.showError(e, where, change));
        this.focusAfter = [first([...wrong, ...failures.map(({ where }) => where)]), 'url'];
        this.$nextTick(() => this.restoreFocus());
        this.askWhetherSaved(failures.filter(({ e }) => e === NO_ANSWER));
      });
    },
    onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        // first out of an open removal or change, then out of the panel
        const open = this.removing || this.openForm();
        if (open) {
          this.cancel(open);
        } else {
          this.close();
        }
      } else if (event.key === 'Tab') {
        this.trap(event);
      }
    },
    /**
     * @param focus after success: [target key, control] to focus once the list is back
     * @param where where a failure shows: '' at the top, 'add' under the add row, or a target key
     * @param failFocus after a failure: [target key, control] to focus again (the button that
     *                  started it, enabled again first); null: the panel keeps or takes the focus
     */
    run(
      change: Change,
      focus: [string, string] | null = null,
      where = '',
      failFocus: [string, string] | null = null,
    ): void {
      this.busy = true;
      this.dropErrors([where]);
      this.saving = change.send().then(() => {
        this.changed = true;
        this.changeSaved = true;
        // closes its own form, unless more was typed there since; those of other addresses stay
        change.saved();
        this.removing = '';
        const typedOn = !!focus && focus[1] === 'change' && !!this.drafts[focus[0]];
        this.focusAfter = typedOn ? null : focus;
        this.load();
      }).catch((e: unknown) => {
        this.showError(e, where, change);
        if (e === NO_ANSWER) {
          this.askWhetherSaved([{ change, where }]);
        }
        // a disabled button takes no focus: enabled before the focus moves
        this.busy = false;
        this.focusAfter = failFocus;
        this.$nextTick(() => this.restoreFocus());
      }).finally(() => {
        this.busy = false;
      });
    },
    showError(e: unknown, where: string, { address }: Change): void {
      // the API's message as text (errorText decodes its XML escaping)
      const text = errorText(e);
      // one address too many: nothing is wrong with the one in the field
      const full = text.replace(/\d+/, '#')
        === translate('FeinwerkUptimeMonitor_ErrorTargetLimit', '#');
      this.errors[where] = {
        text,
        lost: e === NO_ANSWER,
        wrong: !!address && apiMessage(e) !== '' && !full,
      };
      this.changeSaved = false;
    },
    /**
     * The list anew after a failure. A change whose answer was lost may be saved all the same: the
     * next list that comes tells, whatever asked for it (settleLost); the screen behind the panel
     * loads anew in any case.
     */
    askWhetherSaved(lost: Lost[]): void {
      this.changed = this.changed || lost.length > 0;
      this.lost = [...this.lost, ...lost];
      this.load();
    },
    /**
     * The list has come: a change whose answer was lost and that it shows is saved and counts as
     * every other one, with nothing left to try again. The sentence about it goes; it stays at
     * every change that is not saved.
     */
    settleLost(): void {
      const saved = this.lost.filter(({ change }) => change.shown());
      const missing = this.lost.filter(({ change }) => !change.shown());
      this.lost = [];
      if (!saved.length) {
        return;
      }
      saved.forEach(({ change, where }) => {
        change.saved();
        // not what the panel says about a refused one, or another lost one at the same place
        if (this.errors[where]?.lost && !missing.some((other) => other.where === where)) {
          this.forget(where);
        }
      });
      // a form or a question that goes with it may have had the focus: on to the first address from
      // the top that is still not saved
      this.$nextTick(() => {
        const panel = this.$refs.panel as HTMLElement | undefined;
        const next = [...this.targets.map((t) => t.targetKey), 'add']
          .find((where) => this.errors[where]);
        if (next && !this.focusAfter && panel && !panel.contains(document.activeElement)) {
          this.focusAfter = [next, 'url'];
        }
        this.restoreFocus();
      });
    },
    /**
     * the address the row stands for: right after a reset the stored one is the old one until the
     * next run, so the one it goes back to (resetUrl); else the stored one (null when the API sends
     * none). The row, its pencil, the field and what counts as changed all use it
     */
    urlOf(target: TargetRow): string | null {
      if (target.urlSource === 'default' && target.resetUrl && target.resetUrl !== target.url) {
        return target.resetUrl;
      }
      return target.url;
    },
    /** the address as the row shows it, also in the switch's name */
    addressOf(target: TargetRow): string {
      return this.urlOf(target) || this.kindLabel(target.kind, target.targetKey);
    },
    toggle(target: TargetRow, event?: Event): void {
      const on = !target.enabled;
      const box = event && event.target instanceof HTMLInputElement ? event.target : null;
      this.run({
        send: () => api.updateTarget(this.idSite, target.targetKey, '', on ? '1' : '0')
          .catch((e: unknown) => {
            // not saved: the box shows the saved state again, like its On/Off
            if (box) {
              box.checked = !on;
            }
            throw e;
          }),
        saved: () => {
          // the panel may close before the list is back
          const row = this.rowOf(target.targetKey);
          if (row) {
            row.enabled = on;
          }
        },
        shown: () => this.rowOf(target.targetKey)?.enabled === on,
      }, [target.targetKey, 'toggle'], target.targetKey);
    },
    rowOf(key: string): TargetRow | undefined {
      return this.targets.find((t) => t.targetKey === key);
    },
    /** an address counts as changed: it is checked once the panel closes, and says so until then */
    checkOnClose(key: string): void {
      if (!this.changedKeys.includes(key)) {
        this.changedKeys.push(key);
      }
    },
    /** the address typed in this target's form */
    urlChange(target: TargetRow): Change {
      const key = target.targetKey;
      const draft = this.drafts[key];
      const url = draft.url.trim();
      return {
        address: true,
        send: () => api.updateTarget(this.idSite, key, url, ''),
        saved: () => {
          this.checkOnClose(key);
          if (this.drafts[key] !== draft) {
            // left meanwhile, or opened again
            return;
          }
          if (draft.url.trim() === url) {
            this.closeForm(key);
          } else {
            // typed on since: a change of the address that is saved now
            draft.from = url;
          }
        },
        // this address, not only another one than before: somebody else may have changed it
        shown: () => this.rowOf(key)?.url === url,
      };
    },
    /**
     * For an address that takes the place of the one in this target's form: call it once that
     * address is saved. What was typed there since stays, as a change of the one saved now
     */
    replaceForm(key: string, url: string): () => void {
      const typed = this.drafts[key]?.url;
      return () => {
        const draft = this.drafts[key];
        if (draft && draft.url !== typed && draft.url !== draft.from) {
          draft.from = url;
        } else {
          this.closeForm(key);
        }
      };
    },
    /** one more address */
    addition(kind: string, url: string): Change {
      // as the server compares: an address it has already stays as it is, switched on
      const plain = (value: string | null) => (value || '').trim().toLowerCase().replace(/\/+$/, '');
      const replace = this.replaceForm('proxy', url);
      const shown = () => this.targets.some((t) => t.kind === kind && t.enabled
        && plain(t.url) === plain(url));
      return {
        address: true,
        send: () => api.addTarget(this.idSite, kind, url),
        saved: () => {
          this.added.push({ shown, listed: false });
          // not what was typed since
          if (this.newUrl.trim() === url) {
            this.newUrl = '';
            this.forget('add');
          }
          if (kind === 'proxy') {
            // a website has one
            replace();
          }
        },
        shown,
      };
    },
    /** a long address shows its end, where the cursor is: here its start changed, "https" */
    showStart(): void {
      // after the focus, which startEdit() sets with the next tick
      this.$nextTick(() => {
        const field = document.activeElement;
        if (field instanceof HTMLInputElement && field.type === 'url') {
          field.setSelectionRange(0, 'https'.length);
          field.scrollLeft = 0;
        }
      });
    },
    startEdit(target: TargetRow): void {
      const url = this.urlOf(target) || '';
      this.drafts[target.targetKey] = { url, from: url };
      this.focusRow(target.targetKey, 'url');
    },
    saveUrl(target: TargetRow): void {
      // Enter in the field, too, waits for a change that is being saved: of two sent side by side
      // the older one may arrive last and stay
      if (this.busy || this.refusal(this.drafts[target.targetKey].url, target.kind)) {
        return;
      }
      this.run(this.urlChange(target), [target.targetKey, 'change'], target.targetKey);
    },
    remove(target: TargetRow): void {
      // a reset takes the setting's address with the next run: closing the panel checks at once
      const reset = this.isReset(target);
      // done: a reset row stays, the focus on its pencil (a deleted row is gone: the panel);
      // refused: the question stays, with the focus on its button again
      this.run({
        send: () => api.deleteTarget(this.idSite, target.targetKey),
        saved: () => {
          if (reset) {
            this.checkOnClose(target.targetKey);
          }
          if (this.removing === target.targetKey) {
            this.removing = '';
          }
        },
        shown: () => (this.rowOf(target.targetKey)?.urlSource ?? 'default') === 'default',
      }, reset ? [target.targetKey, 'change'] : null, target.targetKey,
      [target.targetKey, 'remove']);
    },
    add(): void {
      if (this.refusal(this.newUrl, this.newKind)) {
        return;
      }
      this.run(this.addition(this.newKind, this.newUrl.trim()), null, 'add');
    },
    /**
     * Why the API would refuse this address, said while somebody types it; '' for one it takes. As
     * the API does: http or https with a host, no spaces, no user name or password, a port that is
     * one (the API reads "8o" as 8), not too long, and for what is checked without parameters (the
     * tracker, the JavaScript tracker, a proxy, a container) no "?" or "#"
     */
    refusal(value: string, kind: string): string {
      const url = value.trim();
      const server = /^https?:\/\/([^/?#]*)/i.exec(url)?.[1] || '';
      // the last colon, never one inside the brackets of an IPv6 address
      const [, host, port] = /^(.*?)(?::([^:\]]*))?$/.exec(server) || ['', '', ''];
      if (!host) {
        return translate('FeinwerkUptimeMonitor_ErrorUrl');
      }
      if (/\s/.test(url)) {
        return translate('FeinwerkUptimeMonitor_UiUrlNoSpaces');
      }
      if (server.includes('@')) {
        return translate('FeinwerkUptimeMonitor_UiUrlNoLogin');
      }
      if (port && !(/^\d{1,5}$/.test(port) && Number(port) <= 65535)) {
        return translate('FeinwerkUptimeMonitor_UiUrlPort');
      }
      if (new TextEncoder().encode(url).length > LONGEST) {
        return translate('FeinwerkUptimeMonitor_UiUrlTooLong');
      }
      return ['tracker', 'js', 'proxy', 'container'].includes(kind) && /[?#]/.test(url)
        ? translate('FeinwerkUptimeMonitor_UiUrlNoParameters') : '';
    },
    canAdopt(suggestion: Suggestion): boolean {
      return suggestion.idSite === this.idSite
        && ['web', 'proxy', 'ui', 'tracker', 'js'].includes(suggestion.kind);
    },
    adopt(suggestion: Suggestion): void {
      if (this.idSite > 0) {
        this.run(this.addition(suggestion.kind, suggestion.url));
        return;
      }
      const replace = this.replaceForm(suggestion.key, suggestion.url);
      this.run({
        send: () => api.updateTarget(0, suggestion.key, suggestion.url, ''),
        saved: () => {
          this.checkOnClose(suggestion.key);
          replace();
        },
        shown: () => this.rowOf(suggestion.key)?.url === suggestion.url,
      });
    },
    kindLabel(kind: string, key: string): string {
      if (kind === 'container') {
        return translate('FeinwerkUptimeMonitor_UiKind_container', key.replace('ctr:', ''));
      }
      return translate(`FeinwerkUptimeMonitor_UiKind_${kind}`);
    },
    sourceLabel(source: string): string {
      return translate(`FeinwerkUptimeMonitor_UiSource_${source}`);
    },
    /** Keeps the focus inside the panel while it is open. */
    trap(event: KeyboardEvent): void {
      const panel = this.$refs.panel as HTMLElement;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select, [href]',
      ));
      if (!items.length) {
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      // also when the panel itself or nothing in it has the focus (right after it opened, or
      // after a control vanished)
      if (document.activeElement === panel || !panel.contains(document.activeElement)) {
        (event.shiftKey ? last : first).focus();
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        last.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === last) {
        first.focus();
        event.preventDefault();
      }
    },
    /** a change that is still being saved goes on: the screen behind hears of it once it is over */
    close(): void {
      if (this.closed) {
        // "Done", through after the panel was closed
        return;
      }
      this.closed = true;
      const outcome = (): PanelOutcome => {
        // an address that is switched off is not checked, one that is gone neither
        const checked = this.changedKeys.filter((key) => this.rowOf(key)?.enabled);
        const added = this.added.some(({ shown, listed }) => !listed || shown());
        return [this.changed, added || checked.length > 0, checked];
      };
      const later = this.busy && this.saving ? this.saving.then(outcome) : null;
      this.$emit('close', outcome(), later);
      if (this.opener) {
        this.opener.focus();
      }
    },
  },
});
</script>
