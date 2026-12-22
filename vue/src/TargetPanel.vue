<!--
  Matomo - free/libre analytics platform

  @link    https://matomo.org
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Side panel: the check targets of one website (idSite 0: Matomo's own), to change an address,
  switch a target off and on, add another address or a tracking proxy, remove a target set by hand,
  and adopt what was found on the website. The address is text; the switch is its own control with
  its own name ("Check <address>") and a small On/Off next to it, so a click on the address never
  switches a check off. Escape first leaves an open change or removal, then closes the panel; an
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
            <!-- with a list already there, a change was saved and only its new state is missing -->
            {{ translate(targets.length ? 'FeinwerkUptimeMonitor_UiTargetsRefreshFailed'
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
          v-if="error && errorOnTop"
          class="fwum-inline-error"
          role="alert"
        >{{ error }}</p>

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
                <span class="fwum-muted">{{ kindLabel(target.kind, target.targetKey) }},
                  {{ sourceLabel(target.urlSource) }}</span>
              </div>
              <span
                v-if="editing !== target.targetKey && removing !== target.targetKey"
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
                                         urlOf(target))"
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
                                         removeWord(target), target.url)"
                  :disabled="busy"
                  @click="startRemove(target)"
                ><span
                  class="icon-delete"
                  aria-hidden="true"
                /></button>
              </span>
            </div>
            <div
              v-if="editing === target.targetKey"
              class="fwum-edit-list__edit"
            >
              <input
                v-model="draftUrl"
                type="url"
                class="browser-default fwum-input"
                data-fwum-focus="url"
                :aria-label="translate('FeinwerkUptimeMonitor_UiUrl')"
                :aria-invalid="draftUrl !== '' && !validUrl(draftUrl)"
                @keydown.enter.prevent="validUrl(draftUrl) && saveUrl(target)"
              >
              <button
                type="button"
                class="btn btn-outline btn-small"
                :disabled="busy || !validUrl(draftUrl)"
                @click="saveUrl(target)"
              >{{ translate('FeinwerkUptimeMonitor_UiSave') }}</button>
              <button
                type="button"
                class="btn btn-outline btn-small"
                @click="cancel(target.targetKey)"
              >{{ translate('FeinwerkUptimeMonitor_UiCancel') }}</button>
              <p
                v-if="draftUrl !== '' && !validUrl(draftUrl)"
                class="fwum-inline-error"
              >{{ translate('FeinwerkUptimeMonitor_ErrorUrl') }}</p>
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
              v-if="error && errorAt === target.targetKey"
              class="fwum-inline-error"
              role="alert"
            >{{ error }}</p>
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
            >
              <option value="web">{{ translate('FeinwerkUptimeMonitor_UiAddWeb') }}</option>
              <option value="proxy">{{ translate('FeinwerkUptimeMonitor_UiKind_proxy') }}</option>
            </select>
            <input
              v-model="newUrl"
              type="url"
              class="browser-default fwum-input"
              placeholder="https://"
              :aria-label="translate('FeinwerkUptimeMonitor_UiUrl')"
              :aria-invalid="newUrl !== '' && !validUrl(newUrl)"
            >
            <button
              type="submit"
              class="btn btn-outline btn-small"
              :disabled="busy || !validUrl(newUrl)"
            >{{ translate('FeinwerkUptimeMonitor_UiAdd') }}</button>
          </div>
          <p
            v-if="newUrl !== '' && newUrl !== 'https://' && !validUrl(newUrl)"
            class="fwum-inline-error"
          >{{ translate('FeinwerkUptimeMonitor_ErrorUrl') }}</p>
          <p
            v-if="error && errorAt === 'add'"
            class="fwum-inline-error"
            role="alert"
          >{{ error }}</p>
        </form>
      </div>

      <!-- every change saves at once: the footer only closes -->
      <div class="fwum-panel__foot">
        <button
          type="button"
          class="btn fwum-primary"
          :disabled="busy"
          @click="done"
        >{{ translate('FeinwerkUptimeMonitor_UiDone') }}</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import { api } from './api';
import { Suggestion, TargetRow } from './types';
import { breakParts, errorText } from './format';
import { httpsOf } from './hints';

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
  },
  emits: ['close'],
  data() {
    return {
      targets: [] as TargetRow[],
      suggestions: [] as Suggestion[],
      busy: false,
      loading: true,
      loadFailed: false,
      removing: '',
      changed: false,
      error: '',
      /** where the error shows: '' at the top, 'add' under the add row, else a target's row */
      errorAt: '',
      editing: '',
      /** an address was changed or added: the page checks at once when the panel closes */
      addressChanged: false,
      // the keys of the addresses changed or added here: they say "Checking" until their check
      changedKeys: [] as string[],
      /** the address whose change is still to be opened (edit), '' none or done */
      toEdit: this.edit,
      /** the address whose reset question is still to be opened (remove), '' none or done */
      toRemove: this.resetKey,
      draftUrl: '',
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
    /** an error shows next to its row or the add row; at the top when that is not there */
    errorOnTop(): boolean {
      if (this.errorAt === 'add') {
        return this.idSite <= 0;
      }
      return this.errorAt === '' || !this.targets.some((t) => t.targetKey === this.errorAt);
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
    // on the document: a control that disappears (Change, Remove, Save) leaves the focus on the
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
    /** Loads the list, also after every change; resolves with whether it came. */
    load(): Promise<boolean> {
      this.loadFailed = false;
      return api.targets(this.idSite).then((answer) => {
        this.targets = answer.targets.filter((t) => t.kind !== 'processing');
        this.suggestions = answer.suggestions;
        return true;
      }).catch(() => {
        this.loadFailed = true;
        return false;
      }).finally(() => {
        this.loading = false;
        this.restoreFocus();
      });
    },
    /**
     * "Try again": the loading line instead of the failure, and no add form, until the list is
     * there; the focus waits on the panel, then goes to the list's first switch, or back to "Try
     * again" when it failed again.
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
          if (next) {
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
      this.draftUrl = httpsOf(url);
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
        // the whole row with its buttons, not only the field: on a phone the field alone can end at
        // the lower edge, with Save and Cancel out of sight below it
        if (row && typeof row.scrollIntoView === 'function') {
          row.scrollIntoView({ block: 'nearest' });
        }
      });
    },
    restoreFocus(): void {
      const panel = this.$refs.panel as HTMLElement | undefined;
      if (this.focusAfter) {
        const [key, control] = this.focusAfter;
        this.focusAfter = null;
        this.focusRow(key, control);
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
    cancel(key: string): void {
      this.editing = '';
      this.removing = '';
      this.focusRow(key, 'change');
    },
    /**
     * "Done" never drops what was typed: a valid address in the add row or an open change is saved
     * first, an invalid one keeps the panel open with its message next to the field.
     */
    done(): void {
      const typed = this.newUrl.trim() !== '' && this.newUrl.trim() !== 'https://';
      const target = this.targets.find((t) => t.targetKey === this.editing);
      const changed = target !== undefined && this.draftUrl.trim() !== (this.urlOf(target) || '');
      if ((typed && !this.validUrl(this.newUrl)) || (changed && !this.validUrl(this.draftUrl))) {
        return;
      }
      const saves: Promise<unknown>[] = [];
      // the first save that fails says where its message shows
      let failedAt: string | null = null;
      const at = (where: string) => (e: unknown) => {
        failedAt = failedAt ?? where;
        throw e;
      };
      if (changed && target) {
        saves.push(api.updateTarget(this.idSite, target.targetKey, this.draftUrl.trim(), '')
          .then(() => { this.changedKeys.push(target.targetKey); })
          .catch(at(target.targetKey)));
      }
      if (typed && this.idSite > 0) {
        saves.push(api.addTarget(this.idSite, this.newKind, this.newUrl.trim()).catch(at('add')));
      }
      if (!saves.length) {
        this.close();
        return;
      }
      this.busy = true;
      this.error = '';
      Promise.all(saves).then(() => {
        this.changed = true;
        this.addressChanged = true;
        this.close();
      }).catch((e: unknown) => {
        this.showError(e, failedAt ?? '');
        this.load();
      }).finally(() => {
        this.busy = false;
      });
    },
    onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        // first out of an open change or removal, then out of the panel
        const open = this.editing || this.removing;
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
      request: Promise<unknown>,
      focus: [string, string] | null = null,
      where = '',
      failFocus: [string, string] | null = null,
    ): void {
      this.busy = true;
      this.error = '';
      request.then(() => {
        this.changed = true;
        this.editing = '';
        this.removing = '';
        this.focusAfter = focus;
        this.load();
      }).catch((e: unknown) => {
        this.showError(e, where);
        // a disabled button takes no focus: enabled before the focus moves
        this.busy = false;
        this.focusAfter = failFocus;
        this.$nextTick(() => this.restoreFocus());
      }).finally(() => {
        this.busy = false;
      });
    },
    showError(e: unknown, where: string): void {
      // the API's message as text (errorText decodes its XML escaping)
      this.error = errorText(e);
      this.errorAt = where;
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
      const box = event && event.target instanceof HTMLInputElement ? event.target : null;
      this.run(api.updateTarget(this.idSite, target.targetKey, '', target.enabled ? '0' : '1')
        .catch((e: unknown) => {
          // not saved: the box shows the saved state again, like its On/Off
          if (box) {
            box.checked = target.enabled;
          }
          throw e;
        }), [target.targetKey, 'toggle'], target.targetKey);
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
      this.editing = target.targetKey;
      this.draftUrl = this.urlOf(target) || '';
      this.focusRow(target.targetKey, 'url');
    },
    saveUrl(target: TargetRow): void {
      const save = api.updateTarget(this.idSite, target.targetKey, this.draftUrl.trim(), '')
        .then(() => {
          this.addressChanged = true;
          this.changedKeys.push(target.targetKey);
        });
      this.run(save,
        [target.targetKey, 'change'], target.targetKey);
    },
    remove(target: TargetRow): void {
      // a reset takes the setting's address with the next run: closing the panel checks at once
      const reset = this.isReset(target);
      // done: a reset row stays, the focus on its pencil (a deleted row is gone: the panel);
      // refused: the question stays, with the focus on its button again
      this.run(api.deleteTarget(this.idSite, target.targetKey).then((answer) => {
        if (reset) {
          this.addressChanged = true;
          this.changedKeys.push(target.targetKey);
        }
        return answer;
      }), reset ? [target.targetKey, 'change'] : null, target.targetKey,
      [target.targetKey, 'remove']);
    },
    add(): void {
      if (!this.validUrl(this.newUrl)) {
        return;
      }
      this.run(api.addTarget(this.idSite, this.newKind, this.newUrl.trim()).then((row) => {
        this.newUrl = '';
        this.addressChanged = true;
        return row;
      }), null, 'add');
    },
    /** http or https with a host: a missing scheme gets the friendly text at once */
    validUrl(value: string): boolean {
      return /^https?:\/\/[^\s/?#]+/i.test(value.trim());
    },
    canAdopt(suggestion: Suggestion): boolean {
      return suggestion.idSite === this.idSite
        && ['web', 'proxy', 'ui', 'tracker', 'js'].includes(suggestion.kind);
    },
    adopt(suggestion: Suggestion): void {
      this.run((this.idSite === 0
        ? api.updateTarget(0, suggestion.key, suggestion.url, '')
        : api.addTarget(this.idSite, suggestion.kind, suggestion.url))
        .then(() => { this.addressChanged = true; }));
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
    close(): void {
      this.$emit('close', this.changed, this.addressChanged, this.changedKeys);
      if (this.opener) {
        this.opener.focus();
      }
    },
  },
});
</script>
