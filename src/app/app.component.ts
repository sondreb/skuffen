import {
  ChangeDetectorRef,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from "@angular/core";
import { IconComponent } from "./icon.component";
import { FormsModule } from "@angular/forms";
import { MATERIAL_IMPORTS } from "./material";
import { DEMO_COMMITMENTS, DEMO_MERGE, DEMO_SHUFFLE, isDemoMode } from "./demo-mode";
import { ImagePreviewComponent } from "./image-preview.component";
import { type ImagePreview, previewImageSrc } from "./image-preview";
import { mapRelationEdges, type MapRelationEdge } from "./map/map-edges";
import { mapPinsForGraph } from "./map/map-pins";
import { PeopleMapComponent, type MapPin } from "./map/people-map.component";
import {
  graphKindLabel,
  graphLegendKinds,
  peopleGraphModel,
  type GraphPersonNode,
  type GraphRelationEdge,
} from "./graph/graph-edges";
import { PeopleGraphComponent } from "./graph/people-graph.component";
import { PeopleGalleryComponent } from "./gallery/people-gallery.component";
import {
  avatarHue,
  PEOPLE_GALLERY_MODES,
  type PeopleGalleryMode,
} from "./gallery/people-gallery";
import type {
  FactProvenanceView,
  FactSuggestion,
  FollowInterval,
  MergeProposal,
  NameResearchProposal,
  PersonView,
  PlaceLinkRole,
  PlaceView,
  ProviderId,
} from "./models";
import {
  followRows,
  groupPendingFacts,
  inspectableMemory,
  pendingFacts,
  toldRows,
  type PendingMemoryFact,
  type PendingMemoryGroup,
} from "./services/memory";
import { GeocodeService, type GeocodeHit } from "./services/geocode.service";
import { DOCUMENT_KIND, type RelationKind } from "../../packages/okf/src/index";
import { FollowService } from "./services/follow.service";
import { grokConnectionLabel } from "./services/grok-oauth";
import { IoService, isTauri } from "./services/io.service";
import { PeoplePaneService } from "./services/people-pane.service";
import {
  PEOPLE_SORT_LABELS,
  PEOPLE_SORT_METHODS,
  sortPeople,
  type PeopleSortMethod,
} from "./services/people-sort";
import { PeopleSortService } from "./services/people-sort.service";
import { SelfService } from "./services/self.service";
import { ThemeService } from "./services/theme.service";
import { normalizeThemePreference, type ThemePreference } from "./services/theme";
import { PeopleService } from "./services/people.service";
import { ProvidersService } from "./services/providers.service";
import {
  deleteMergeField,
  dismissMergeProposal,
  findDuplicateCandidates,
  mergeWritesWithoutAccept,
  planAcceptedMerge,
  proposeMerge,
  rememberDismissedPair,
  setAllMergeFieldsKept,
  setMergeFieldKept,
} from "./services/merge";
import {
  CARD_SECTION_LABELS,
  CARD_SECTIONS,
  cardPanelId,
  cardTabId,
  nextCardSection,
  type CardSection,
} from "./card-tabs";
import { localDocumentBundlePath, localFileName, localFileObjectUrl } from "./file-open";
import { personListPhotoUrl } from "./list-photo";
import {
  DIORAMA_MENU_LABEL,
  DIORAMA_NEEDS_GROK,
  DIORAMA_NEEDS_PHOTO,
  DIORAMA_PHOTO_TITLE,
  DIORAMA_PROGRESS,
  dioramaPhotoFileName,
  extensionForMime,
  personHasDiorama,
  sniffImageMime,
} from "./services/imagine";
import {
  isPublicHttpUrl,
  checkedSuggestions,
  sourcesForSuggestion,
  deleteProposedFact,
  dismissNameProposal,
  keepFetchedPhoto,
  nameAcceptErrorMessage,
  normalizeInterval,
  photoFileNameFromUrl,
  photoPreviewUrl,
  planAcceptedNameProposal,
  proposeNameResearch,
  provenanceForAcceptedSuggestion,
  readPublicPhotoBytes,
  setAllFactsChecked,
  setFactChecked,
  showResearchEmptyState,
  skippedPhotosNotice,
  writesForAcceptedSuggestion,
} from "./services/research";
import { visibleProvenanceLine } from "./services/provenance";
import {
  applyPolishedTalkingPoints,
  buildLocalBrief,
  demoPolishTalkingPoints,
  parseEventPaste,
  writesForAcceptedBrief,
  type MeetingBrief,
  type MeetingEvent,
} from "./services/brief";
import {
  buildDailyShuffle,
  buildLocalReconnectDraft,
  dismissShuffleWrites,
  skipShuffleWrites,
  writesForAcceptedDraft,
  type ReconnectDraft,
  type ReconnectSuggestion,
} from "./services/shuffle";
import {
  TIMELINE_EMPTY,
  buildPersonTimeline,
  type TimelineEvent,
} from "./services/timeline";
import {
  COMMITMENTS_EMPTY,
  buildCommitmentList,
  commitmentTitle,
  commitmentsOpenWrites,
  dismissCommitmentWrites,
  dropCommitmentWrites,
  proposeCommitmentWrites,
  proposeCommitmentsFromAcceptedNotes,
  proposeCommitmentsFromText,
  rememberDroppedCommitment,
  setAllCommitmentsChecked,
  setCommitmentChecked,
  commitmentNoteBody,
  writesForAcceptedCommitments,
  writesForDoneCommitment,
  type CommitmentProposal,
  type CommitmentRow,
} from "./services/commitments";
import {
  CAPTURE_NEEDS_PROVIDER,
  DEMO_CAPTURE_NOTE,
  captureItemsAsSuggestions,
  captureLabel,
  deleteCaptureItem,
  dismissCaptureProposal,
  dropCaptureAudio,
  planAcceptedCapture,
  proposeCapture as makeCaptureProposal,
  resolveCaptureNoteSlug,
  setAllCaptureChecked,
  setCaptureChecked,
  showCaptureEmptyState,
  speechRecognitionAvailable,
  transcriptFromSpeechResults,
  type CaptureProposal,
  type CaptureSource,
} from "./services/capture";
import {
  RELATION_KINDS,
  collapseEquivalentSuggestions,
  equivalentSuggestionIds,
  searchPeople,
  currentField,
  newSuggestions,
  aboutText,
  noteText,
  otherPeopleForRelation,
  relationKindLabel,
  relationOfferKey,
  relationRoleLabel,
  relationRoleOptions,
  relationCue,
} from "./services/relations";
import {
  PLACE_LINK_ROLES,
  emptyPlacesCopy,
  placeRoleLabel,
} from "./services/places";
import { existingTags, normalizeTag, suggestTags } from "./services/tags";
import { UPDATE_WHISPER } from "./services/update";
import { UpdateService } from "./services/update.service";
import { ViewHistory, snapshotView, type AppView } from "./services/view-history";

type Panel =
  | "none"
  | "create"
  | "edit"
  | "providers"
  | "map"
  | "graph"
  | "people"
  | "propose"
  | "merge"
  | "delete"
  | "memory"
  | "brief"
  | "capture"
  | "shuffle"
  | "commitments"
  | "places"
  | "place-create";

type SpeechSession = {
  stop: () => void;
  abort?: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
};
type FactSurface = "none" | "drop" | "pin" | "note" | "suggest";

@Component({
  selector: "app-root",
  imports: [
    IconComponent,
    FormsModule,
    ...MATERIAL_IMPORTS,
    PeopleMapComponent,
    PeopleGraphComponent,
    PeopleGalleryComponent,
    ImagePreviewComponent,
  ],
  templateUrl: "./app.component.html",
  styleUrls: ["./workspace.css", "./app.component.css", "./profile.css"],
})
export class AppComponent implements OnInit, OnDestroy {
  readonly people = inject(PeopleService);
  readonly providers = inject(ProvidersService);
  readonly geocode = inject(GeocodeService);
  readonly follow = inject(FollowService);
  readonly self = inject(SelfService);
  readonly theme = inject(ThemeService);
  readonly peoplePane = inject(PeoplePaneService);
  readonly peopleSort = inject(PeopleSortService);
  readonly peopleSortMethods = PEOPLE_SORT_METHODS;
  private readonly io = inject(IoService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly updates = inject(UpdateService);
  readonly updateWhisper = UPDATE_WHISPER;
  private readonly findInput = viewChild<ElementRef<HTMLInputElement>>("findInput");
  private readonly menuSheet = viewChild<ElementRef<HTMLElement>>("menuSheet");
  private readonly menuBtn = viewChild<ElementRef<HTMLButtonElement>>("menuBtn");
  private readonly captureField = viewChild<ElementRef<HTMLTextAreaElement>>("captureField");
  private readonly nameField = viewChild<ElementRef<HTMLInputElement>>("nameField");

  readonly query = signal("");
  toolsExpanded = true;
  readonly galleryModes = PEOPLE_GALLERY_MODES;
  readonly avatarHue = avatarHue;
  readonly filterKinds = ["", ...RELATION_KINDS] as const;
  private readonly mainPane = viewChild<ElementRef<HTMLElement>>("mainPane");
  private readonly noteField = viewChild<ElementRef<HTMLTextAreaElement>>("noteField");
  readonly galleryMode = signal<PeopleGalleryMode>("large");
  readonly relationKindFilter = signal<RelationKind | "">("");
  /** Signal-backed so `@if (panel === "create")` and `browsing` stay in sync after Add person. */
  private readonly panelState = signal<Panel>("none");
  get panel(): Panel {
    return this.panelState();
  }
  set panel(value: Panel) {
    this.panelState.set(value);
    this.mainPane()?.nativeElement.scrollTo(0, 0);
  }
  fact: FactSurface = "none";
  cardSection: CardSection = "about";
  readonly cardSections = CARD_SECTIONS;
  readonly cardSectionLabels = CARD_SECTION_LABELS;
  openedFilePath: string | null = null;
  menuOpen = false;
  personMenu: { slug: string; x: number; y: number } | null = null;
  imagePreview: ImagePreview | null = null;
  dioramaBusy = false;
  readonly dioramaMenuLabel = DIORAMA_MENU_LABEL;
  showMore = false;
  addingSocial = false;
  dragging = false;
  pinDropped = false;
  notice: string | null = null;
  actionError: string | null = null;
  addressQuery = "";
  geocodeHits: GeocodeHit[] = [];
  geocodeBusy = false;
  geocodeError = "";
  pendingPin: { latitude: number; longitude: number; address?: string; source: "search" | "pin" } | null = null;
  mapFocus: { latitude: number; longitude: number; zoom?: number } | null = null;
  mapAssignSlug = "";
  draft = blankDraft();
  private readonly quickNotes = new Map<string, { title: string; body: string }>();
  private draftKey(slug: string) { return JSON.stringify([this.people.bundleRoot(), slug]); }
  savingNote = false;
  savingPerson = false;

  quickNote(slug: string) {
    let draft = this.quickNotes.get(this.draftKey(slug));
    if (!draft) {
      draft = { title: "", body: "" };
      this.quickNotes.set(this.draftKey(slug), draft);
    }
    return draft;
  }
  socialNetwork = "";
  socialHandle = "";
  socialUrl = "";
  addingRelation = false;
  tagDraft = "";
  addingPlaceLink = false;
  placeLinkTarget = "";
  placeLinkRole: PlaceLinkRole = "lives";
  placeDraft = blankPlaceDraft();
  relationTarget = "";
  relationKind: RelationKind = "family";
  relationRole = "sibling";
  relationCustomRole = "";
  docTitle = "";
  docNote = "";
  linkSlug = "";
  grokKey = "";
  geminiKey = "";
  lookupHint = "";
  lookupStatus = "";
  searchedWeb = false;
  profileChoice = "";
  private lookupSlug: string | null = null;
  readonly currentField = currentField;
  nameProposal: NameResearchProposal | null = null;
  researchRequestedWithoutProvider = false;
  mergeProposal: MergeProposal | null = null;
  pendingDelete: PersonView | null = null;
  meetingBrief: MeetingBrief | null = null;
  briefEventPaste = "";
  briefEvent: MeetingEvent = {};
  captureNote = "";
  captureProposal: CaptureProposal | null = null;
  captureRequestedWithoutProvider = false;
  shuffleSuggestions: ReconnectSuggestion[] = [];
  pickedShuffle: ReconnectSuggestion | null = null;
  reconnectDraft: ReconnectDraft | null = null;
  private skippedShuffleSlugs = new Set<string>();
  commitmentProposal: CommitmentProposal | null = null;
  commitmentSourceNote = "";
  captureRecording = false;
  private captureSpeech: SpeechSession | null = null;
  readonly dismissedMerges = signal<string[]>([]);
  readonly droppedCommitments = signal<string[]>([]);
  checkedSuggestionIds = new Set<string>();
  suggestionTask: "ask" | "research" | "saving" | null = null;
  /** Delete/Reject: never write these ids, even if a leftover proposal is still stored. */
  readonly rejectedSuggestionIds = signal(new Set<string>());
  /** Suggest facts + Research mint two ids for the same sibling edge. One dismiss covers both. */
  readonly rejectedRelationKeys = signal(new Set<string>());
  readonly desktop = isTauri();
  readonly demoMode = isDemoMode();
  /** Session-only. Never written to OKF, settings, or the people-graph. */
  private readonly viewHistory = new ViewHistory();
  private applyingHistory = false;
  readonly canNavBack = signal(false);
  readonly canNavForward = signal(false);

  readonly search = computed(() => searchPeople(this.people.people(), this.query(), this.relationKindFilter()));
  readonly noteText = noteText;
  readonly aboutText = aboutText;
  readonly filtered = computed(() =>
    sortPeople(
      this.search().matches,
      this.peopleSort.method(),
      this.peopleSort.lastOpened(),
    ),
  );
  readonly relationKinds = RELATION_KINDS;

  readonly empty = computed(() => this.people.ready() && this.people.people().length === 0);
  readonly browsing = computed(
    () =>
      this.people.ready() &&
      this.panelState() === "none" &&
      !this.people.selected() &&
      !this.people.selectedPlace() &&
      this.people.people().length > 0,
  );
  readonly placesEmptyCopy = emptyPlacesCopy();
  readonly placeLinkRoles = PLACE_LINK_ROLES;
  readonly activeProvider = computed(() => this.providers.activeProvider());
  readonly bothProviders = computed(() => this.providers.availableProviders().length === 2);
  readonly personCount = computed(() => this.people.people().length);
  readonly personCountLabel = computed(() => {
    const n = this.personCount();
    if (!n) return "People";
    return n === 1 ? "1 person" : `${n} people`;
  });
  readonly mapPins = computed<MapPin[]>(() =>
    mapPinsForGraph({ places: this.people.places(), people: this.people.people() }),
  );
  readonly mapEdges = computed<MapRelationEdge[]>(() => mapRelationEdges(this.people.people()));
  readonly mapLegendKinds = computed(() => {
    const present = new Set(this.mapEdges().map((edge) => edge.kind));
    return RELATION_KINDS.filter((kind) => present.has(kind));
  });
  readonly graphModel = computed(() => peopleGraphModel(this.people.people()));
  readonly graphNodes = computed<GraphPersonNode[]>(() => this.graphModel().nodes);
  readonly graphEdges = computed<GraphRelationEdge[]>(() => this.graphModel().edges);
  readonly graphLegendKinds = computed(() => graphLegendKinds(this.graphEdges()));
  readonly visibleSuggestions = computed(() => {
    const rejectedIds = this.rejectedSuggestionIds();
    const rejectedKeys = this.rejectedRelationKeys();
    return collapseEquivalentSuggestions(
      this.suggestionPool().filter((item) => {
        if (rejectedIds.has(item.id)) return false;
        const key = relationOfferKey(item);
        return !key || !rejectedKeys.has(key);
      }),
    );
  });
  readonly selectedFollow = computed(() => {
    const slug = this.people.selected()?.slug;
    return slug ? this.follow.followFor(slug) : null;
  });
  readonly grokLabel = computed(() => grokConnectionLabel(this.providers.status()));
  readonly mergeCandidates = computed(() =>
    findDuplicateCandidates(this.people.people(), this.dismissedMerges()),
  );
  readonly visibleMerge = computed(() => {
    const selected = this.people.selected();
    const candidates = this.mergeCandidates();
    if (!selected) return candidates[0] ?? null;
    return (
      candidates.find(
        (item) => item.keeper.slug === selected.slug || item.incoming.slug === selected.slug,
      ) ?? null
    );
  });
  readonly memoryRows = computed(() =>
    inspectableMemory({
      proposals: this.follow.proposals(),
      follows: this.follow.follows(),
      people: this.people.people().map((person) => ({ slug: person.slug, title: person.title })),
      memoryLog: this.follow.memoryLog(),
    }),
  );
  readonly pendingMemoryGroups = computed(() => groupPendingFacts(pendingFacts(this.memoryRows())));
  readonly followMemoryRows = computed(() => followRows(this.memoryRows()));
  readonly toldMemoryRows = computed(() => toldRows(this.memoryRows()));
  readonly captureNeedsProvider = CAPTURE_NEEDS_PROVIDER;
  readonly demoCaptureNote = DEMO_CAPTURE_NOTE;
  readonly timelineEmpty = TIMELINE_EMPTY;
  readonly commitmentsEmpty = COMMITMENTS_EMPTY;
  readonly allCommitments = computed(() =>
    buildCommitmentList({
      people: this.people.people(),
      droppedIds: this.droppedCommitments(),
    }),
  );
  readonly selectedCommitments = computed(() => {
    const person = this.people.selected();
    if (!person) return [];
    return buildCommitmentList({
      people: [person],
      droppedIds: this.droppedCommitments(),
    });
  });
  readonly selectedTimeline = computed(() => {
    const person = this.people.selected();
    if (!person) return [];
    return buildPersonTimeline({
      person,
      follow: this.follow.followFor(person.slug),
    });
  });

  async ngOnInit(): Promise<void> {
    await this.peopleSort.load();
    await this.people.bootstrap();
    await this.providers.refresh();
    await this.follow.load();
    await this.self.load();
    await this.theme.load();
    await this.peoplePane.load();
    const settings = await this.io.getSettings();
    this.dismissedMerges.set(settings.dismissedMerges ?? []);
    this.droppedCommitments.set(settings.droppedCommitments ?? []);
    await this.follow.start();
    this.offerMergeIfNeeded(false);
  }

  ngOnDestroy(): void {
    this.stopCaptureRecording();
    this.follow.stop();
  }

  toggleMenu(): void {
    if (this.menuOpen) this.closeMenu(true);
    else this.openMenu();
  }

  openMenu(): void {
    this.menuOpen = true;
    void this.providers.refresh();
    this.focusSoon(() => {
      const sheet = this.menuSheet()?.nativeElement;
      return sheet?.querySelector<HTMLElement>("button") ?? sheet ?? undefined;
    });
  }

  closeMenu(returnFocus = false): void {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    if (returnFocus) this.focusSoon(() => this.menuBtn()?.nativeElement);
  }

  focusFind(): void {
    this.closeMenu();
    this.peoplePane.openFilter();
    this.focusSoon(() => {
      const input = this.findInput()?.nativeElement;
      input?.select();
      return input;
    });
  }

  @HostListener("document:keydown.escape")
  onEscape(): void {
    if (this.imagePreview) {
      this.closeImagePreview();
      return;
    }
    if (this.personMenu) {
      this.closePersonMenu();
      return;
    }
    if (this.menuOpen) {
      this.closeMenu(true);
      return;
    }
    if (this.panel === "propose") {
      this.dismissProposal();
      return;
    }
    if (this.panel === "merge") {
      this.closeMergeSheet();
      return;
    }
    if (this.panel === "delete") {
      this.cancelDelete();
      return;
    }
    if (this.panel === "brief") {
      this.dismissBrief();
      return;
    }
    if (this.panel === "capture") {
      this.dismissCapture();
      return;
    }
    if (this.panel === "shuffle") {
      this.dismissShuffle();
      return;
    }
    if (this.panel === "commitments") {
      this.closeCommitments();
      return;
    }
    if (
      this.panel === "providers" ||
      this.panel === "create" ||
      this.panel === "edit" ||
      this.panel === "map" ||
      this.panel === "graph" ||
      this.panel === "people" ||
      this.panel === "memory" ||
      this.panel === "places" ||
      this.panel === "place-create"
    ) {
      void this.leaveSheet();
    }
  }

  @HostListener("document:keydown", ["$event"])
  onDocumentKey(event: KeyboardEvent): void {
    const meta = event.ctrlKey || event.metaKey;
    if (meta && event.key === ",") {
      event.preventDefault();
      this.openMenu();
      return;
    }
    if (meta && event.key.toLowerCase() === "k" && !event.shiftKey) {
      event.preventDefault();
      this.focusFind();
      return;
    }
    if (meta && event.shiftKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      this.openCapture();
      return;
    }
    if (event.key === "/" && !meta && !event.altKey && !this.isTypingTarget(event.target)) {
      event.preventDefault();
      this.focusFind();
      return;
    }
    if (this.menuOpen && event.key === "Tab") {
      this.cycleMenuFocus(event);
    }
  }

  @HostListener("document:pointerdown", ["$event"])
  onDocumentPointer(event: PointerEvent): void {
    const target = event.target;
    if (this.personMenu) {
      if (target instanceof Element && target.closest("[data-person-menu]")) return;
      this.closePersonMenu();
    }
    if (this.peoplePane.filterOpen() && this.peoplePane.collapsed()) {
      if (!(target instanceof Element) || !target.closest("[data-people-filter-wrap]")) {
        this.peoplePane.closeFilter();
      }
    }
    if (this.peoplePane.sortOpen()) {
      if (!(target instanceof Element) || !target.closest("[data-people-sort-wrap]")) {
        this.peoplePane.closeSort();
      }
    }
    if (!this.menuOpen) return;
    if (!(target instanceof Node)) return;
    if (this.menuSheet()?.nativeElement.contains(target)) return;
    if (this.menuBtn()?.nativeElement.contains(target)) return;
    this.closeMenu();
  }

  async open(person: PersonView): Promise<void> {
    this.recordView(
      snapshotView({ panel: "none", selectedSlug: person.slug, selectedPlaceSlug: null }),
    );
    this.panel = "none";
    this.menuOpen = false;
    this.personMenu = null;
    this.closeImagePreview();
    this.pendingDelete = null;
    this.fact = "none";
    this.cardSection = "about";
    this.openedFilePath = null;
    this.notice = null;
    this.actionError = null;
    this.pinDropped = false;
    this.addingSocial = false;
    this.addingRelation = false;
    this.addingPlaceLink = false;
    this.tagDraft = "";
    this.resetLookup();
    this.nameProposal = null;
    this.researchRequestedWithoutProvider = false;
    this.resetLocationDraft(person);
    await this.people.select(person.slug);
    if (this.people.selected()?.slug !== person.slug) return;
    if (this.follow.suggestionsFor(person.slug).length) {
      this.fact = "suggest";
      this.lookupSlug = person.slug;
      this.checkAllVisibleSuggestions();
    }
  }

  async openBySlug(slug: string): Promise<void> {
    const person = this.people.people().find((item) => item.slug === slug);
    if (person) await this.open(person);
  }

  openMap(): void {
    this.recordView(
      snapshotView({
        panel: "map",
        selectedSlug: this.people.selected()?.slug ?? null,
        selectedPlaceSlug: this.people.selectedPlace()?.slug ?? null,
      }),
    );
    this.menuOpen = false;
    this.panel = "map";
    this.fact = "none";
    this.mapAssignSlug = this.people.selected()?.slug ?? "";
    this.resetLocationDraft(this.people.selected());
  }

  openGraph(): void {
    this.recordView(
      snapshotView({
        panel: "graph",
        selectedSlug: this.people.selected()?.slug ?? null,
        selectedPlaceSlug: this.people.selectedPlace()?.slug ?? null,
      }),
    );
    this.menuOpen = false;
    this.panel = "graph";
    this.fact = "none";
  }

  openPeople(): void {
    if (this.browsing() || (this.empty() && this.panel === "none" && !this.people.selectedPlace())) {
      this.menuOpen = false;
      return;
    }
    this.recordView(snapshotView({ panel: "people" }));
    this.menuOpen = false;
    this.panel = "people";
    this.fact = "none";
    this.people.selected.set(null);
    this.people.selectedPlace.set(null);
  }

  /** Sheet Back / Escape: prior view, not Home by default. */
  leaveSheet(): Promise<void> {
    if (this.viewHistory.canBack()) return this.historyBack();
    this.panel = "none";
    return Promise.resolve();
  }

  async historyBack(): Promise<void> {
    const view = this.viewHistory.back();
    if (!view) return;
    await this.applyHistoricView(view);
  }

  async historyForward(): Promise<void> {
    const view = this.viewHistory.forward();
    if (!view) return;
    await this.applyHistoricView(view);
  }

  private currentView(): AppView {
    return snapshotView({
      panel: this.panel,
      selectedSlug: this.people.selected()?.slug ?? null,
      selectedPlaceSlug: this.people.selectedPlace()?.slug ?? null,
    });
  }

  private recordView(next: AppView): void {
    if (this.applyingHistory) return;
    this.viewHistory.push(this.currentView(), next);
    this.syncNavChrome();
  }

  private replaceHistoryTip(): void {
    if (this.applyingHistory) return;
    this.viewHistory.replaceTip(this.currentView());
    this.syncNavChrome();
  }

  private syncNavChrome(): void {
    this.canNavBack.set(this.viewHistory.canBack());
    this.canNavForward.set(this.viewHistory.canForward());
  }

  private async applyHistoricView(view: AppView): Promise<void> {
    const fromProviders = this.panel === "providers";
    this.applyingHistory = true;
    try {
      this.menuOpen = false;
      this.personMenu = null;
      this.closeImagePreview();
      this.fact = "none";
      this.notice = null;
      this.actionError = null;
      this.panel = view.panel as Panel;
      if (view.selectedSlug) {
        const person = this.people.people().find((item) => item.slug === view.selectedSlug);
        if (person) {
          this.pendingDelete = null;
          this.cardSection = "about";
          this.openedFilePath = null;
          this.pinDropped = false;
          this.addingSocial = false;
          this.addingRelation = false;
          this.addingPlaceLink = false;
          this.tagDraft = "";
          this.resetLocationDraft(person);
          await this.people.select(person.slug);
          if (fromProviders && this.lookupSlug === person.slug) this.fact = "suggest";
        } else {
          await this.people.select(null);
        }
      } else {
        await this.people.select(null);
      }
      if (view.selectedPlaceSlug) {
        await this.people.selectPlace(view.selectedPlaceSlug);
      } else {
        await this.people.selectPlace(null);
      }
    } finally {
      this.applyingHistory = false;
      this.syncNavChrome();
    }
  }

  kindLabelForGraph(kind: string): string {
    return graphKindLabel(kind);
  }

  openPlaces(): void {
    this.recordView(snapshotView({ panel: "places" }));
    this.menuOpen = false;
    this.panel = "places";
    this.fact = "none";
    this.people.selected.set(null);
    this.people.selectedPlace.set(null);
  }

  startCreatePlace(): void {
    this.recordView(snapshotView({ panel: "place-create" }));
    this.placeDraft = blankPlaceDraft();
    this.notice = null;
    this.actionError = null;
    this.pendingPin = null;
    this.geocodeHits = [];
    this.geocodeError = "";
    this.addressQuery = "";
    this.pinDropped = false;
    this.panel = "place-create";
    this.menuOpen = false;
    this.people.selected.set(null);
    this.people.selectedPlace.set(null);
  }

  async savePlaceDraft(): Promise<void> {
    if (!this.placeDraft.title.trim()) return;
    this.actionError = null;
    try {
      const created = await this.people.createPlace({
        title: this.placeDraft.title,
        notes: this.placeDraft.notes,
        address: this.pendingPin?.address || this.placeDraft.address || undefined,
        latitude: this.pendingPin?.latitude,
        longitude: this.pendingPin?.longitude,
        source: this.pendingPin?.source,
      });
      this.panel = "none";
      await this.people.selectPlace(created.slug);
      this.replaceHistoryTip();
    } catch (err) {
      this.actionError = err instanceof Error ? err.message : "Could not save this place.";
    }
  }

  async openPlaceCard(place: PlaceView): Promise<void> {
    this.recordView(
      snapshotView({ panel: "none", selectedSlug: null, selectedPlaceSlug: place.slug }),
    );
    this.panel = "none";
    this.menuOpen = false;
    this.fact = "none";
    this.notice = null;
    this.actionError = null;
    await this.people.selectPlace(place.slug);
  }

  async openPlaceBySlug(slug: string): Promise<void> {
    const place = this.people.places().find((item) => item.slug === slug);
    if (place) await this.openPlaceCard(place);
  }

  async closePlaceCard(): Promise<void> {
    this.notice = null;
    this.actionError = null;
    this.openPlaces();
  }

  async addPlaceLink(): Promise<void> {
    const person = this.people.selected();
    if (!person || !this.placeLinkTarget) return;
    this.actionError = null;
    try {
      await this.people.linkPersonToPlace(person.slug, {
        placeSlug: this.placeLinkTarget,
        role: this.placeLinkRole,
      });
      this.addingPlaceLink = false;
      this.placeLinkTarget = "";
    } catch (err) {
      this.actionError = err instanceof Error ? err.message : "Could not link that place.";
    }
  }

  async removePlaceLink(link: { slug: string; role: PlaceLinkRole }): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.unlinkPersonFromPlace(person.slug, { placeSlug: link.slug, role: link.role });
  }

  roleLabelForPlace(role: string): string {
    return placeRoleLabel(role);
  }

  placesForLink(): PlaceView[] {
    return this.people.places();
  }

  async closeFile(): Promise<void> {
    this.fact = "none";
    this.cardSection = "about";
    this.openedFilePath = null;
    this.notice = null;
    this.actionError = null;
    this.pinDropped = false;
    this.addingSocial = false;
    this.addingRelation = false;
    this.addingPlaceLink = false;
    this.tagDraft = "";
    this.closeImagePreview();
    this.resetLookup();
    this.nameProposal = null;
    this.resetLocationDraft(null);
    this.openPeople();
  }

  startCreate(): void {
    this.recordView(snapshotView({ panel: "create" }));
    this.resetLookup();
    this.draft = blankDraft();
    this.showMore = false;
    this.notice = null;
    this.actionError = null;
    this.panel = "create";
    this.menuOpen = false;
    this.fact = "none";
    this.nameProposal = null;
    this.people.selected.set(null);
    this.people.selectedPlace.set(null);
    this.cardSection = "about";
    this.tagDraft = "";
    this.addingRelation = this.addingSocial = this.addingPlaceLink = false;
    this.resetLocationDraft(null);
    this.cdr.detectChanges();
    const name = this.nameField()?.nativeElement;
    if (name) {
      name.focus();
      name.scrollIntoView({ block: "nearest" });
      return;
    }
    this.focusSoon(() => this.nameField()?.nativeElement);
  }

  startEdit(): void {
    const person = this.people.selected();
    if (!person) return;
    this.recordView(
      snapshotView({ panel: "edit", selectedSlug: person.slug, selectedPlaceSlug: null }),
    );
    this.draft = {
      title: person.title,
      description: person.description ?? "",
      givenName: person.givenName ?? "",
      familyName: person.familyName ?? "",
      email: person.email ?? "",
      phone: person.phone ?? "",
      body: person.body,
    };
    this.showMore = true;
    this.panel = "edit";
  }

  async saveDraft(): Promise<void> {
    if (this.savingPerson || !this.draft.title.trim()) return;
    this.savingPerson = true;
    this.actionError = null;
    try {
      if (this.panel === "create") {
        await this.people.createPerson({ ...this.draft });
        this.clearFilters();
      } else if (this.panel === "edit" && this.people.selected()) {
        await this.people.updatePerson(this.people.selected()!.slug, { ...this.draft });
      }
      this.panel = "none";
      this.fact = "none";
      this.replaceHistoryTip();
      this.offerMergeIfNeeded(true);
    } catch (err) {
      this.actionError = err instanceof Error ? err.message : "Could not save this person.";
    } finally {
      this.savingPerson = false;
    }
  }

  setFact(next: FactSurface): void {
    this.fact = this.fact === next ? "none" : next;
    this.notice = null;
    if (this.fact === "suggest" && this.lookupSlug !== this.people.selected()?.slug) {
      this.resetLookup();
      this.lookupSlug = this.people.selected()?.slug ?? null;
      this.checkAllVisibleSuggestions();
    }
    if (this.fact === "note") this.focusSoon(() => this.noteField()?.nativeElement);
    if (this.fact === "pin") {
      this.resetLocationDraft(this.people.selected());
    }
  }

  selectCardSection(section: CardSection): void {
    this.cardSection = section;
    if (section !== "files") this.openedFilePath = null;
  }

  onCardTabKey(event: KeyboardEvent, section: CardSection): void {
    const next = nextCardSection(section, event.key);
    if (!next) return;
    event.preventDefault();
    this.selectCardSection(next);
    queueMicrotask(() => document.getElementById(cardTabId(next))?.focus());
  }

  cardTabId(section: CardSection): string {
    return cardTabId(section);
  }

  cardPanelId(section: CardSection): string {
    return cardPanelId(section);
  }

  fileLabel(doc: PersonView["documents"][number]): string {
    return localFileName(doc.resource, doc.title);
  }

  async openDocument(doc: PersonView["documents"][number]): Promise<void> {
    const path = localDocumentBundlePath(doc.resource);
    if (!path) {
      this.actionError = "That file is not a local OKF document.";
      return;
    }
    const bytes = await this.io.readBytes(this.people.bundleRoot(), path);
    if (!bytes?.byteLength) {
      this.actionError = "Could not read that file from this machine.";
      return;
    }
    this.actionError = null;
    if (this.desktop) {
      const { openPath } = await import("@tauri-apps/plugin-opener");
      await openPath(`${this.people.bundleRoot()}/${path}`);
      this.openedFilePath = doc.path;
      return;
    }
    const url = localFileObjectUrl(bytes, path);
    if (!url) {
      this.actionError = "Could not open that local file.";
      return;
    }
    const link = document.createElement("a");
    link.href = url;
    link.download = this.fileLabel(doc);
    link.rel = "noreferrer";
    link.click();
    URL.revokeObjectURL(url);
    this.openedFilePath = doc.path;
  }

  openTimelineEvent(row: TimelineEvent): void {
    if (row.kind === "place") this.setFact("pin");
    else if (row.kind === "follow") this.setFact("suggest");
    else this.fact = "none";
    if (row.kind === "note") this.selectCardSection("about");
    else if (row.kind === "photo") this.selectCardSection("photos");
    else if (row.kind === "document") this.selectCardSection("files");
    const path = row.path;
    if (!path || typeof document === "undefined") return;
    queueMicrotask(() => {
      const target = document.querySelector(`[data-okf-path="${cssAttr(path)}"]`);
      target?.scrollIntoView({ block: "nearest" });
    });
  }

  async addNote(): Promise<void> {
    const person = this.people.selected();
    if (!person || this.savingNote) return;
    const key = this.draftKey(person.slug);
    const draft = this.quickNote(person.slug);
    const body = draft.body.trim();
    if (!body) return;
    const title = draft.title.trim() || body.split(/\n/)[0].slice(0, 48);
    this.savingNote = true;
    this.actionError = null;
    try {
      await this.people.addNote(person.slug, title, body);
      this.quickNotes.delete(key);
      if (this.people.selected()?.slug === person.slug && this.fact === "note") {
        this.selectCardSection("about");
        this.fact = "none";
      }
    } catch (err) {
      this.actionError = err instanceof Error ? err.message : "Could not save this note.";
    } finally {
      this.savingNote = false;
    }
  }

  relationOthers(slug: string): Array<{ slug: string; title: string }> {
    return otherPeopleForRelation(this.people.people(), slug).map((item) => ({
      slug: item.slug,
      title: item.title,
    }));
  }

  relationRoleChoices(): string[] {
    return relationRoleOptions(this.relationKind);
  }

  onRelationKindChange(kind: RelationKind): void {
    this.relationKind = kind;
    const presets = relationRoleOptions(kind);
    if (!presets.includes(this.relationRole)) this.relationRole = presets[0] ?? "custom";
  }

  setRelationKindFilter(kind: RelationKind | ""): void {
    this.relationKindFilter.set(kind);
  }

  clearFilters(): void {
    this.query.set("");
    this.relationKindFilter.set("");
  }

  dismissNarrowPane(event: MouseEvent): void {
    if (event.target instanceof Element && event.target.closest("button:not(.group-title)") &&
        !this.peoplePane.collapsed() && matchMedia("(max-width: 660px)").matches) {
      void this.peoplePane.setCollapsed(true);
    }
  }

  onPersonListKey(event: KeyboardEvent): void {
    if (!(event.target instanceof HTMLElement) || !event.target.matches("[data-person-row]")) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const next = event.key === "ArrowUp" ? event.target.previousElementSibling : event.target.nextElementSibling;
    if (next instanceof HTMLElement && next.matches("[data-person-row]")) next.focus();
    else if (event.key === "ArrowUp") this.focusFind();
  }

  onFindKey(event: KeyboardEvent): void {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      this.clearFilters();
      this.peoplePane.closeFilter();
      (event.target as HTMLInputElement).blur();
    } else if (event.key === "Enter" && this.query().trim()) {
      const first = this.filtered()[0];
      if (first) {
        this.peoplePane.closeFilter();
        (event.target as HTMLInputElement).blur();
        if (!this.peoplePane.collapsed() && matchMedia("(max-width: 660px)").matches) void this.peoplePane.setCollapsed(true);
        void this.open(first);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      document.querySelector<HTMLElement>("[data-person-row]")?.focus();
    }
  }

  peopleSortLabel(method: PeopleSortMethod): string {
    return PEOPLE_SORT_LABELS[method];
  }

  async setPeopleSort(method: PeopleSortMethod): Promise<void> {
    await this.peopleSort.set(method);
    this.peoplePane.closeSort();
  }

  setTheme(preference: unknown): void {
    void this.theme.set(normalizeThemePreference(preference));
  }

  readonly knownPersonTags = computed(() => existingTags(this.people.people()));

  tagSuggestionsFor(person: PersonView): string[] {
    if (!this.tagDraft) return [];
    return suggestTags(this.knownPersonTags(), this.tagDraft, person.tags);
  }

  onTagDraftChange(value: string): void {
    if (value.includes(",")) {
      const parts = value.split(",");
      const last = parts.pop() ?? "";
      for (const part of parts) void this.addPersonTag(part);
      this.tagDraft = last;
      return;
    }
    this.tagDraft = value;
  }

  onTagKey(event: KeyboardEvent): void {
    if (event.key === "Enter") {
      event.preventDefault();
      void this.addPersonTag(this.tagDraft);
    }
  }

  async addPersonTag(raw: string): Promise<void> {
    const person = this.people.selected();
    const tag = normalizeTag(raw);
    if (!person || !tag) return;
    this.tagDraft = "";
    await this.people.addPersonTag(person.slug, tag);
  }

  async removePersonTag(tag: string): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.removePersonTag(person.slug, tag);
  }

  kindLabelForRelation(kind: RelationKind): string {
    return relationKindLabel(kind);
  }

  roleLabelForRelation(role: string): string {
    return relationRoleLabel(role);
  }

  async addRelation(): Promise<void> {
    const person = this.people.selected();
    if (!person || !this.relationTarget) return;
    const role =
      this.relationRole === "custom" ? this.relationCustomRole.trim() : this.relationRole;
    if (!role) return;
    this.actionError = null;
    try {
      await this.people.addRelation(person.slug, {
        relatedSlug: this.relationTarget,
        kind: this.relationKind,
        role,
      });
      this.relationTarget = "";
      this.relationCustomRole = "";
      this.addingRelation = false;
      this.selectCardSection("relations");
    } catch (error) {
      this.actionError = error instanceof Error ? error.message : String(error);
    }
  }

  async removeRelation(edge: PersonView["relations"][number]): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.removeRelation(person.slug, {
      relatedSlug: edge.slug,
      kind: edge.kind,
      role: edge.role,
    });
  }

  async addSocial(): Promise<void> {
    const person = this.people.selected();
    if (!person || !this.socialNetwork.trim() || !this.socialUrl.trim()) return;
    await this.people.addSocial(person.slug, this.socialNetwork.trim(), this.socialUrl.trim(), this.socialHandle.trim() || undefined);
    this.socialNetwork = "";
    this.socialHandle = "";
    this.socialUrl = "";
    this.addingSocial = false;
    this.selectCardSection("about");
  }

  async addPhoto(): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    if (this.desktop) {
      const source = await this.people.pickPhoto();
      if (!source) return;
      await this.people.addPhoto(person.slug, source);
      this.notice = null;
      this.selectCardSection("photos");
      return;
    }
    document.getElementById("skuffen-photo-file")?.click();
  }

  async pickProfileImage(): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    if (this.desktop) {
      const source = await this.people.pickPhoto();
      if (!source) return;
      await this.people.setProfileImage(person.slug, { sourcePath: source });
      this.notice = null;
      this.selectCardSection("photos");
      return;
    }
    document.getElementById("skuffen-profile-file")?.click();
  }

  async onProfileFileChosen(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const person = this.people.selected();
    if (person && file) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await this.people.setProfileImage(person.slug, { fileName: file.name, bytes });
      this.notice = null;
      this.selectCardSection("photos");
    }
    input.value = "";
  }

  async onPhotoFileChosen(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    const person = this.people.selected();
    if (person && files?.length) {
      for (const file of Array.from(files)) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        await this.people.addPhotoBytes(person.slug, file.name, bytes);
      }
      this.notice = null;
      this.selectCardSection("photos");
    }
    input.value = "";
  }

  async usePhotoAsProfile(photo: PersonView["photos"][number]): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.setProfileFromPhoto(person.slug, photo);
    this.notice = null;
  }

  isProfilePhoto(person: PersonView, photo: PersonView["photos"][number]): boolean {
    return Boolean(person.image && photo.resource && person.image === photo.resource);
  }

  onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes("Files")) return;
    if (!this.people.selected() && !this.browsing()) return;
    event.preventDefault();
    this.dragging = true;
    if (this.people.selected()) this.fact = "drop";
  }

  onDragLeave(event: DragEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && (event.currentTarget as Node).contains(next)) return;
    this.dragging = false;
  }

  async onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    this.dragging = false;
    const files = event.dataTransfer?.files;
    if (!files?.length) return;
    const person = this.people.selected();
    if (!person) return;
    await this.ingestFiles(Array.from(files), person.slug);
  }

  onCardDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    event.stopPropagation();
    this.dragging = true;
  }

  async onDropOnPerson(event: DragEvent, person: PersonView): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    this.dragging = false;
    const files = event.dataTransfer?.files;
    if (!files?.length) return;
    await this.people.select(person.slug);
    await this.ingestFiles(Array.from(files), person.slug);
  }

  async ingestFiles(files: File[], slug: string): Promise<void> {
    this.fact = "drop";
    const images = files.filter((file) => file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|heic)$/i.test(file.name));
    const docs = files.filter((file) => !images.includes(file));

    if (docs.length) {
      await this.attachFiles(slug, docs);
    }

    if (images.length) {
      for (const file of images) {
        const path = (file as File & { path?: string }).path;
        if (this.desktop && path) {
          await this.people.addPhoto(slug, path);
          continue;
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        await this.people.addPhotoBytes(slug, file.name, bytes);
      }
    }

    this.notice = null;
    if (images.length) this.selectCardSection("photos");
    else if (docs.length) this.selectCardSection("files");
  }

  async searchAddress(): Promise<void> {
    const q = this.addressQuery.trim();
    if (!q) return;
    this.geocodeBusy = true;
    this.geocodeError = "";
    this.notice = null;
    try {
      this.geocodeHits = await this.geocode.search(q);
      if (this.geocodeHits.length === 0) {
        this.geocodeError = "No addresses matched. Try a more specific query.";
      }
    } catch (error) {
      this.geocodeHits = [];
      this.geocodeError = error instanceof Error ? error.message : String(error);
    } finally {
      this.geocodeBusy = false;
    }
  }

  pickGeocodeHit(hit: GeocodeHit): void {
    this.pendingPin = {
      latitude: hit.latitude,
      longitude: hit.longitude,
      address: hit.label,
      source: "search",
    };
    this.pinDropped = true;
    this.mapFocus = { latitude: hit.latitude, longitude: hit.longitude, zoom: 14 };
    this.addressQuery = hit.label;
    this.geocodeHits = [];
  }

  async onMapDrop(coords: { latitude: number; longitude: number }): Promise<void> {
    this.pendingPin = { ...coords, source: "pin" };
    this.pinDropped = true;
    this.mapFocus = { ...coords, zoom: 14 };
    this.geocodeError = "";
    this.notice = null;
    try {
      const hit = await this.geocode.reverse(coords.latitude, coords.longitude);
      if (hit && this.pendingPin?.source === "pin") {
        this.pendingPin = { ...this.pendingPin, address: hit.label };
      }
    } catch {
      /* reverse geocode is optional; the pin still stays local */
    }
  }

  async savePendingLocation(slug?: string): Promise<void> {
    const target = slug || this.mapAssignSlug || this.people.selected()?.slug;
    if (!target || !this.pendingPin) return;
    await this.people.setLocation(target, {
      title: this.pendingPin.address,
      address: this.pendingPin.address,
      latitude: this.pendingPin.latitude,
      longitude: this.pendingPin.longitude,
      source: this.pendingPin.source,
    });
    this.pendingPin = null;
    this.geocodeHits = [];
    this.pinDropped = true;
    this.notice = null;
  }

  async clearPersonLocation(): Promise<void> {
    const person = this.people.selected();
    if (!person?.location) return;
    await this.people.clearLocation(person.slug);
    this.resetLocationDraft(null);
    this.pinDropped = false;
  }

  private resetLocationDraft(person: PersonView | null): void {
    this.addressQuery = person?.location?.address ?? "";
    this.geocodeHits = [];
    this.geocodeError = "";
    this.pendingPin = null;
    this.pinDropped = Boolean(person?.location);
    this.mapFocus = person?.location
      ? { latitude: person.location.latitude, longitude: person.location.longitude, zoom: 13 }
      : null;
  }

  async pickAndAddDocument(): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    if (this.desktop) {
      const source = await this.people.pickDocument();
      if (!source) return;
      const fileName = source.split(/[\\/]/).pop() || `document-${Date.now()}`;
      await this.people.addDocument(person.slug, {
        fileName,
        sourcePath: source,
        title: this.docTitle.trim() || stem(fileName),
        kind: DOCUMENT_KIND,
        note: this.docNote.trim() || undefined,
      });
      this.clearDocDraft();
      this.selectCardSection("files");
      return;
    }
    document.getElementById("skuffen-document-file")?.click();
  }

  async onDocumentFileChosen(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    const person = this.people.selected();
    if (person && files?.length) {
      await this.attachFiles(person.slug, files);
    }
    input.value = "";
  }

  async attachFiles(slug: string, files: FileList | File[]): Promise<void> {
    for (const file of Array.from(files)) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await this.people.addDocument(slug, {
        fileName: file.name,
        bytes,
        title: this.docTitle.trim() || stem(file.name),
        kind: DOCUMENT_KIND,
        note: this.docNote.trim() || undefined,
      });
    }
    this.clearDocDraft();
    this.selectCardSection("files");
  }

  async linkSelectedDocument(docSlug: string): Promise<void> {
    if (!this.linkSlug) return;
    await this.people.linkDocument(docSlug, this.linkSlug);
    this.linkSlug = "";
  }

  unlinkedPeople(doc: PersonView["documents"][number]): PersonView[] {
    return this.people.people().filter((item) => !doc.subjects.includes(`people/${item.slug}/person.md`));
  }

  kindLabel(_kind?: string): string {
    return "File";
  }

  private clearDocDraft(): void {
    this.docTitle = "";
    this.docNote = "";
  }

  showProposeEmpty(): boolean {
    return showResearchEmptyState({
      requested: this.researchRequestedWithoutProvider,
      demoMode: this.demoMode,
      hasProvider: Boolean(this.activeProvider()),
      busy: this.providers.busy(),
      proposalCount: this.nameProposal?.facts.length ?? 0,
    });
  }

  showSuggestEmpty(): boolean {
    return showResearchEmptyState({
      requested: this.researchRequestedWithoutProvider,
      demoMode: this.demoMode,
      hasProvider: Boolean(this.activeProvider()),
      busy: this.providers.busy(),
      proposalCount: this.visibleSuggestions().length,
    });
  }

  private gateWithoutProvider(notice: string): boolean {
    if (this.demoMode || this.activeProvider()) {
      this.researchRequestedWithoutProvider = false;
      return false;
    }
    this.notice = notice;
    this.openMenu();
    this.researchRequestedWithoutProvider = true;
    return true;
  }

  private resetLookup(): void {
    this.lookupHint = "";
    this.lookupStatus = "";
    this.searchedWeb = false;
    this.lookupSlug = null;
    this.profileChoice = "";
    this.checkedSuggestionIds = new Set();
    this.clearRejectedSuggestions();
  }

  lookupSources(item: FactSuggestion) {
    return (item.sources ?? []).filter((link) => isPublicHttpUrl(link.resource)).map((link) => ({
      url: link.resource, label: new URL(link.resource).hostname.replace(/^www\./, ""),
    }));
  }

  private reportLookup(provider: string, count: number): string {
    const prefix = this.demoMode ? "Demo results" : provider + " · Web searched";
    return prefix + (count ? " · " + count + (count === 1 ? " new suggestion" : " new suggestions")
      : " · No new details. Try a company, city or website.");
  }

  async requestSuggestions(source: "ask" | "research"): Promise<void> {
    const person = this.people.selected();
    if (!person || this.suggestionTask || this.providers.busy()) return;
    this.fact = "suggest";
    this.notice = this.actionError = null;
    this.lookupStatus = "";
    this.lookupSlug = person.slug;
    if (this.gateWithoutProvider("Connect Grok or Gemini in Menu → Providers first.")) return;
    this.suggestionTask = source;
    this.clearRejectedSuggestions();
    try {
      const result = await this.providers.lookup(person, source, this.lookupHint, this.relationOthers(person.slug));
      const current = this.people.people().find((item) => item.slug === person.slug);
      if (!current) return;
      const items = newSuggestions(current, this.follow.suggestionsFor(person.slug), result.items);
      await this.follow.storeResearch(person.slug, items, { source, prompt: result.prompt });
      if (this.people.selected()?.slug !== person.slug) return;
      if (source === "research") {
        this.searchedWeb = true;
        this.lookupStatus = this.reportLookup(result.provider, items.length);
      } else if (!items.length) this.lookupStatus = "No new suggestions from this card.";
      this.selectSuggestions(items, false, this.checkedSuggestionIds);
    } catch (error) {
      if (this.people.selected()?.slug === person.slug) {
        this.actionError = error instanceof Error ? error.message : "Could not load suggestions.";
      }
    } finally {
      this.suggestionTask = null;
      this.cdr.markForCheck();
    }
  }

  matchingDraft(): PersonView | undefined {
    const name = this.draft.title.trim().toLowerCase();
    return name ? this.people.people().find((item) => item.title.trim().toLowerCase() === name) : undefined;
  }

  async researchExisting(person: PersonView): Promise<void> {
    const hint = this.lookupHint;
    await this.open(person);
    if (this.people.selected()?.slug !== person.slug) return;
    this.fact = "suggest";
    this.lookupSlug = person.slug;
    this.lookupHint = hint;
    this.cdr.markForCheck();
  }

  async researchDraftName(): Promise<void> {
    const draft = this.draft;
    const name = draft.title.trim();
    if (!name || this.providers.busy() || this.savingPerson) return;
    this.notice = this.actionError = null;
    this.lookupStatus = "";
    this.menuOpen = false;
    if (this.panel !== "propose") this.recordView(snapshotView({ panel: "propose" }));
    this.panel = "propose";
    this.people.selected.set(null);
    this.nameProposal = null;
    if (this.gateWithoutProvider("Connect Grok or Gemini in Menu → Providers first.")) return;
    try {
      const result = await this.providers.lookup(name, "research", this.lookupHint);
      if (this.panel !== "propose" || this.draft !== draft || draft.title.trim() !== name) return;
      const items = collapseEquivalentSuggestions(result.items).filter((item) =>
        !item.field || draft[item.field].trim() !== item.value?.trim());
      this.lookupStatus = this.reportLookup(result.provider, items.length);
      if (!items.length) return;
      this.nameProposal = {
        query: name,
        facts: items.map((suggestion) => ({
          id: suggestion.id,
          suggestion,
          checked: !suggestion.field || !draft[suggestion.field].trim(),
        })),
      };
      await this.follow.storeResearch("", items, { source: "research", query: name, prompt: result.prompt });
    } catch (error) {
      if (this.panel === "propose" && this.draft === draft) this.actionError = nameAcceptErrorMessage(error);
    } finally {
      this.cdr.markForCheck();
    }
  }

  refineLookup(): void {
    this.dismissProposal();
    void this.historyBack();
  }

  toggleProposalFact(id: string, checked: boolean): void {
    if (!this.nameProposal) return;
    this.nameProposal = setFactChecked(this.nameProposal, id, checked);
  }

  selectAllProposalFacts(checked: boolean): void {
    if (!this.nameProposal) return;
    this.nameProposal = setAllFactsChecked(this.nameProposal, checked);
  }

  deleteProposalFact(id: string): void {
    if (!this.nameProposal) return;
    this.lookupStatus = "";
    this.nameProposal = deleteProposedFact(this.nameProposal, id);
    void this.follow.rejectSuggestion(id);
  }

  dismissProposal(): void {
    const pending = this.nameProposal;
    this.nameProposal = null;
    this.panel = "none";
    this.notice = null;
    this.actionError = null;
    this.researchRequestedWithoutProvider = false;
    void dismissNameProposal();
    if (pending) void this.follow.removeSuggestions(pending.facts.map((fact) => fact.id));
  }

  async acceptNameProposal(): Promise<void> {
    const pending = this.nameProposal;
    if (!pending || this.savingPerson) return;
    const plan = planAcceptedNameProposal(pending);
    if (!plan) {
      this.actionError = "Check at least one fact, then Accept selected.";
      return;
    }
    this.actionError = null;
    this.notice = null;
    const accepted = checkedSuggestions(pending);
    const generatedBy = accepted.find((item) => item.generatedBy)?.generatedBy ?? this.providers.actorForActive();
    const sources = accepted.filter((item) => item.kind === "field").flatMap(sourcesForSuggestion);
    this.savingPerson = true;
    let created: PersonView | null = null;
    try {
      created = await this.people.createPerson({ ...this.draft, ...plan.person, generatedBy, sources });
      const skippedPhotos = await this.applyExtras(created.slug, plan.extras, generatedBy);
      await this.follow.removeSuggestions(pending.facts.map((fact) => fact.id));
      await this.openAcceptedNameCard(created, skippedPhotosNotice(skippedPhotos));
    } catch (error) {
      this.actionError = nameAcceptErrorMessage(error);
      if (created) {
        await this.openAcceptedNameCard(created, null);
      }
    } finally {
      this.savingPerson = false;
      this.cdr.markForCheck();
    }
  }

  private async openAcceptedNameCard(created: PersonView, photoNotice: string | null): Promise<void> {
    this.nameProposal = null;
    this.panel = "none";
    this.menuOpen = false;
    this.fact = "none";
    this.clearFilters();
    this.resetLookup();
    this.researchRequestedWithoutProvider = false;
    this.notice = photoNotice;
    await this.people.select(created.slug);
    this.replaceHistoryTip();
    this.offerMergeIfNeeded(true);
  }

  photoPreviewUrl(suggestion: FactSuggestion): string | null {
    return photoPreviewUrl(suggestion);
  }

  proposalHasChecked(): boolean {
    return Boolean(this.nameProposal?.facts.some((fact) => fact.checked));
  }

  offerMergeIfNeeded(openSheet: boolean): void {
    const hit = this.visibleMerge();
    if (!hit) {
      if (this.panel === "merge") this.panel = "none";
      this.mergeProposal = null;
      return;
    }
    const same =
      this.mergeProposal?.keeperSlug === hit.keeper.slug &&
      this.mergeProposal?.incomingSlug === hit.incoming.slug;
    if (!same) {
      this.mergeProposal = proposeMerge(hit.keeper, hit.incoming, hit.overlaps);
    }
    mergeWritesWithoutAccept(this.mergeProposal);
    if (openSheet) {
      this.panel = "merge";
      this.fact = "none";
    }
  }

  openMergeReview(keeperSlug?: string, incomingSlug?: string): void {
    const candidates = this.mergeCandidates();
    const hit =
      keeperSlug && incomingSlug
        ? candidates.find((item) => item.keeper.slug === keeperSlug && item.incoming.slug === incomingSlug)
        : this.visibleMerge();
    if (!hit) return;
    this.mergeProposal = proposeMerge(hit.keeper, hit.incoming, hit.overlaps);
    this.recordView(
      snapshotView({
        panel: "merge",
        selectedSlug: this.people.selected()?.slug ?? hit.keeper.slug,
      }),
    );
    this.panel = "merge";
    this.menuOpen = false;
    this.fact = "none";
    this.notice = null;
  }

  toggleMergeField(id: string, keep: boolean): void {
    if (!this.mergeProposal) return;
    this.mergeProposal = setMergeFieldKept(this.mergeProposal, id, keep);
  }

  selectAllMergeFields(keep: boolean): void {
    if (!this.mergeProposal) return;
    this.mergeProposal = setAllMergeFieldsKept(this.mergeProposal, keep);
  }

  deleteMergeChoice(id: string): void {
    if (!this.mergeProposal) return;
    this.mergeProposal = deleteMergeField(this.mergeProposal, id);
  }

  closeMergeSheet(): void {
    this.notice = null;
    void this.leaveSheet();
  }

  async dismissMerge(): Promise<void> {
    if (!this.mergeProposal) {
      this.closeMergeSheet();
      return;
    }
    this.dismissedMerges.set(
      rememberDismissedPair(this.dismissedMerges(), this.mergeProposal.keeperSlug, this.mergeProposal.incomingSlug),
    );
    await this.persistDismissedMerges();
    this.mergeProposal = null;
    this.notice = null;
    void dismissMergeProposal();
    await this.leaveSheet();
  }

  async keepBothPeople(): Promise<void> {
    await this.dismissMerge();
  }

  async acceptMerge(): Promise<void> {
    if (!this.mergeProposal) return;
    const plan = planAcceptedMerge(this.mergeProposal);
    await this.follow.retargetSlug(plan.incomingSlug, plan.keeperSlug);
    await this.follow.forgetSlug(plan.incomingSlug);
    await this.self.retarget(plan.incomingSlug, plan.keeperSlug);
    await this.peopleSort.retarget(plan.incomingSlug, plan.keeperSlug);
    await this.people.applyMerge(plan);
    this.mergeProposal = null;
    this.panel = "none";
    this.notice = null;
  }

  allMergeFieldsKept(): boolean {
    return Boolean(
      this.mergeProposal &&
        this.mergeProposal.fields.length > 0 &&
        this.mergeProposal.fields.every((field) => field.keep),
    );
  }

  mergeOverlapLabel(): string {
    return this.mergeProposal?.overlaps.map((item) => item.label).join(" · ") ?? "";
  }

  overlapLabels(overlaps: { label: string }[]): string {
    return overlaps.map((item) => item.label).join(" · ");
  }

  async seedDemoDuplicate(): Promise<void> {
    if (!this.demoMode) return;
    const drafts = DEMO_MERGE;
    const people = this.people.people();
    const hasKeeper = people.some((item) => item.title === drafts.keeper.title);
    if (!hasKeeper) {
      const created = await this.people.createPerson({
        title: drafts.keeper.title,
        description: drafts.keeper.description,
        email: drafts.keeper.email,
      });
      await this.people.addNote(created.slug, "Keeper slip (demo)", "Synthetic keeper card. Not a real person.");
    }
    const afterKeeper = this.people.people();
    if (afterKeeper.some((item) => item.title === drafts.incoming.title)) {
      this.offerMergeIfNeeded(true);
      return;
    }
    const twin = await this.people.createPerson({
      title: drafts.incoming.title,
      description: drafts.incoming.description,
      email: drafts.incoming.email,
    });
    await this.people.addNote(twin.slug, drafts.incoming.noteTitle, drafts.incoming.noteBody);
    this.offerMergeIfNeeded(true);
  }

  private async persistDismissedMerges(): Promise<void> {
    const settings = await this.io.getSettings();
    await this.io.saveSettings({ ...settings, dismissedMerges: this.dismissedMerges() });
  }

  private async persistDroppedCommitments(): Promise<void> {
    const settings = await this.io.getSettings();
    await this.io.saveSettings({ ...settings, droppedCommitments: this.droppedCommitments() });
  }

  allProposalChecked(): boolean {
    return Boolean(this.nameProposal && this.nameProposal.facts.length > 0 && this.nameProposal.facts.every((fact) => fact.checked));
  }

  suggestionLabel(item: FactSuggestion): string {
    if (item.kind === "photo") return item.url || item.title;
    if (item.kind === "field") return item.value || item.title;
    if (item.kind === "relation") {
      return `${item.relationRole || "relation"} · ${item.relatedSlug || item.title}`;
    }
    if (item.kind === "tag") return item.tag || item.title;
    return item.body || item.value || item.url || item.title;
  }

  async toggleSelf(slug: string): Promise<void> {
    await this.self.toggle(slug);
  }

  askDelete(person: PersonView): void {
    this.closePersonMenu();
    this.closeImagePreview();
    this.pendingDelete = person;
    this.recordView(
      snapshotView({ panel: "delete", selectedSlug: person.slug }),
    );
    this.panel = "delete";
    this.menuOpen = false;
    this.notice = null;
    this.actionError = null;
  }

  askDeleteFromList(slug: string): void {
    const person = this.people.people().find((item) => item.slug === slug);
    if (!person) {
      this.personMenu = null;
      return;
    }
    this.askDelete(person);
  }

  cancelDelete(): void {
    this.pendingDelete = null;
    void this.leaveSheet();
  }

  async confirmDelete(): Promise<void> {
    const person = this.pendingDelete;
    if (!person) return;
    this.actionError = null;
    try {
      await this.people.deletePerson(person.slug);
      this.quickNotes.delete(this.draftKey(person.slug));
      await this.follow.forgetSlug(person.slug);
      await this.self.forget(person.slug);
      await this.peopleSort.forget(person.slug);
      this.pendingDelete = null;
      this.personMenu = null;
      this.panel = "none";
      this.notice = null;
    } catch (error) {
      this.actionError = error instanceof Error ? error.message : String(error);
    }
  }

  async toggleFollow(enabled: boolean): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    const interval = this.selectedFollow()?.interval ?? "weekly";
    await this.follow.setFollow(person.slug, enabled, interval);
  }

  async setFollowInterval(interval: FollowInterval): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.follow.setFollow(person.slug, true, normalizeInterval(interval));
  }

  async accept(suggestion: FactSuggestion): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    const generatedBy = this.providers.actorForActive();
    const skipped = await this.applyExtras(person.slug, [suggestion], generatedBy);
    if (skipped) {
      this.notice = "Photo download failed. Select it again to retry.";
      this.toggleSuggestionCheck(suggestion.id, false);
      return;
    }
    const twins = equivalentSuggestionIds(this.suggestionPool(), suggestion);
    const next = new Set(this.checkedSuggestionIds);
    this.rejectedSuggestionIds.update((ids) => new Set([...ids, ...twins]));
    for (const id of twins) {
      next.delete(id);
      await this.follow.acceptLocalOnly(id);
    }
    this.checkedSuggestionIds = next;
  }

  async acceptCheckedSuggestions(): Promise<void> {
    const slug = this.people.selected()?.slug;
    if (!slug || this.suggestionTask) return;
    const rejectedIds = this.rejectedSuggestionIds();
    const rejectedKeys = this.rejectedRelationKeys();
    const selected = this.visibleSuggestions().filter((item) => {
      if (!this.checkedSuggestionIds.has(item.id) || rejectedIds.has(item.id)) return false;
      const key = relationOfferKey(item);
      return !key || !rejectedKeys.has(key);
    });
    this.notice = this.actionError = null;
    this.suggestionTask = "saving";
    try {
      for (const item of selected) {
        if (this.people.selected()?.slug !== slug) break;
        await this.accept(item);
      }
      if (this.people.selected()?.slug === slug) this.lookupStatus = this.notice ? "" : "Changes saved";
    } catch (error) {
      this.actionError = error instanceof Error ? error.message : "Could not save suggestions.";
    } finally {
      this.suggestionTask = null;
      this.cdr.markForCheck();
    }
  }

  reject(suggestion: FactSuggestion): void {
    if (this.searchedWeb && this.lookupStatus) this.lookupStatus = "";
    const twins = equivalentSuggestionIds(this.suggestionPool(), suggestion);
    const key = relationOfferKey(suggestion);
    this.rejectedSuggestionIds.update((ids) => new Set([...ids, ...twins]));
    if (key) this.rejectedRelationKeys.update((keys) => new Set([...keys, key]));
    const next = new Set(this.checkedSuggestionIds);
    for (const id of twins) {
      next.delete(id);
      void this.follow.rejectSuggestion(id);
    }
    this.checkedSuggestionIds = next;
  }

  toggleSuggestionCheck(id: string, checked: boolean): void {
    const target = this.suggestionPool().find((item) => item.id === id);
    if (checked && target?.kind === "field") {
      this.selectSuggestions([target], true, this.checkedSuggestionIds);
      return;
    }
    const twins = target ? equivalentSuggestionIds(this.suggestionPool(), target) : [id];
    const next = new Set(this.checkedSuggestionIds);
    for (const twin of twins) {
      if (checked) next.add(twin);
      else next.delete(twin);
    }
    this.checkedSuggestionIds = next;
  }

  private suggestionPool(): FactSuggestion[] {
    const slug = this.people.selected()?.slug;
    return slug ? this.follow.suggestionsFor(slug) : [];
  }

  private clearRejectedSuggestions(): void {
    this.rejectedSuggestionIds.set(new Set());
    this.rejectedRelationKeys.set(new Set());
  }

  selectAllVisibleSuggestions(checked: boolean): void {
    if (checked) this.checkAllVisibleSuggestions(true);
    else this.checkedSuggestionIds = new Set();
  }

  allVisibleSuggestionsChecked(): boolean {
    const items = this.visibleSuggestions();
    return items.length > 0 && items.every((item) => this.checkedSuggestionIds.has(item.id));
  }

  hasCheckedSuggestions(): boolean {
    return this.visibleSuggestions().some((item) => this.checkedSuggestionIds.has(item.id));
  }

  private checkAllVisibleSuggestions(includeChanges = false): void {
    this.selectSuggestions(this.visibleSuggestions(), includeChanges, new Set());
  }

  /** A single-valued field can have competing proposals from separate searches. */
  private selectSuggestions(items: FactSuggestion[], explicit: boolean, initial: Set<string>): void {
    const person = this.people.selected();
    if (!person) return;
    const selected = new Set(initial);
    const pool = this.suggestionPool();
    for (const item of items) {
      if (item.kind === "field") {
        const alternatives = pool.filter((other) => other.field === item.field && other.id !== item.id);
        if (!explicit && (currentField(person, item) || alternatives.length)) continue;
        for (const other of alternatives) selected.delete(other.id);
      }
      selected.add(item.id);
    }
    this.checkedSuggestionIds = selected;
  }

  async clearContact(field: "email" | "phone"): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.clearContactField(person.slug, field);
  }

  async removeSocial(path: string): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.removeSocial(person.slug, path);
  }

  async removePhoto(photo: PersonView["photos"][number]): Promise<void> {
    const person = this.people.selected();
    if (!person) return;
    await this.people.removePhoto(person.slug, photo);
  }

  private async applyExtras(slug: string, extras: FactSuggestion[], fallbackActor: string): Promise<number> {
    let skippedPhotos = 0;
    for (const extra of extras) {
      const generatedBy = extra.generatedBy ?? fallbackActor;
      const write = writesForAcceptedSuggestion(slug, extra);
      const provenance = provenanceForAcceptedSuggestion(extra, generatedBy);
      if (write.type === "photo") {
        const stored = keepFetchedPhoto(
          write,
          await readPublicPhotoBytes(write.url, (url) => this.io.fetchPublicBytes(url)),
        );
        if (!stored) {
          skippedPhotos += 1;
          continue;
        }
        await this.people.addPhotoBytes(
          slug,
          photoFileNameFromUrl(write.url, `research-${Date.now().toString(36)}`),
          stored.bytes,
          write.title,
          generatedBy,
          {
            asProfileIfEmpty: true,
            asProfile: this.profileChoice === extra.id,
            sources: provenance.sources,
            staleAfter: provenance.staleAfter,
          },
        );
      } else if (write.type === "social") {
        await this.people.addSocial(
          write.slug,
          write.network,
          write.url,
          write.handle,
          generatedBy,
          { sources: provenance.sources, staleAfter: provenance.staleAfter },
        );
      } else if (write.type === "field") {
        await this.people.updatePerson(
          write.slug,
          { [write.field]: write.value },
          { generatedBy, sources: provenance.sources },
        );
      } else if (write.type === "relation") {
        if (!this.people.people().some((item) => item.slug === write.relatedSlug)) continue;
        await this.people.addRelation(write.slug, {
          relatedSlug: write.relatedSlug,
          kind: write.relationKind,
          role: write.relationRole,
        });
      } else if (write.type === "place") {
        await this.people.acceptProposedPlace(write);
      } else if (write.type === "tag") {
        await this.people.addPersonTag(write.slug, write.tag);
      } else {
        await this.people.addNote(write.slug, write.title, write.body, generatedBy, {
          sources: provenance.sources,
          staleAfter: provenance.staleAfter,
        });
      }
    }
    return skippedPhotos;
  }

  provenanceLine(value?: FactProvenanceView | null): string {
    return visibleProvenanceLine(value);
  }

  openProviders(): void {
    this.recordView(snapshotView({ panel: "providers" }));
    this.menuOpen = false;
    this.panel = "providers";
    this.people.selected.set(null);
    void this.providers.refresh();
  }

  openMemory(): void {
    this.recordView(snapshotView({ panel: "memory" }));
    this.menuOpen = false;
    this.panel = "memory";
    this.fact = "none";
    this.checkedSuggestionIds = new Set(pendingFacts(this.memoryRows()).map((item) => item.id));
  }

  async openBrief(slug?: string): Promise<void> {
    this.recordView(
      snapshotView({
        panel: "brief",
        selectedSlug: slug || this.people.selected()?.slug || null,
      }),
    );
    this.menuOpen = false;
    this.panel = "brief";
    this.fact = "none";
    this.notice = null;
    const target = slug || this.people.selected()?.slug;
    if (target && this.people.selected()?.slug !== target) {
      await this.people.select(target);
    }
    this.rebuildBrief();
  }

  onBriefEventPaste(text: string): void {
    this.briefEventPaste = text;
    this.briefEvent = parseEventPaste(text);
    this.rebuildBrief();
  }

  rebuildBrief(): void {
    const person = this.people.selected();
    if (!person) {
      this.meetingBrief = null;
      return;
    }
    this.meetingBrief = buildLocalBrief({
      person,
      proposals: this.follow.proposals().filter((item) => item.slug === person.slug),
      follow: this.follow.followFor(person.slug),
      event: this.briefEvent,
    });
  }

  async polishBrief(): Promise<void> {
    if (!this.meetingBrief) return;
    this.notice = null;
    if (this.demoMode) {
      this.meetingBrief = applyPolishedTalkingPoints(
        this.meetingBrief,
        demoPolishTalkingPoints(this.meetingBrief),
        false,
      );
      return;
    }
    const polished = await this.providers.polishBrief(this.meetingBrief);
    if (polished) {
      this.meetingBrief = polished;
      return;
    }
    this.notice = "Local brief is ready offline. Polish needs Grok or Gemini in Menu.";
  }

  async acceptBrief(): Promise<void> {
    if (!this.meetingBrief) return;
    const write = writesForAcceptedBrief(this.meetingBrief);
    await this.people.addNote(write.slug, write.title, write.body);
    this.meetingBrief = null;
    this.briefEventPaste = "";
    this.briefEvent = {};
    this.panel = "none";
    this.notice = null;
  }

  dismissBrief(): void {
    this.meetingBrief = null;
    this.briefEventPaste = "";
    this.briefEvent = {};
    this.panel = "none";
    this.notice = null;
  }

  openShuffle(slug?: string): void {
    this.recordView(
      snapshotView({
        panel: "shuffle",
        selectedSlug: slug || this.people.selected()?.slug || null,
      }),
    );
    this.menuOpen = false;
    this.panel = "shuffle";
    this.fact = "none";
    this.notice = null;
    this.rebuildShuffle();
    if (slug && this.shuffleSuggestions.some((item) => item.slug === slug)) {
      this.pickShuffle(slug);
    }
  }

  rebuildShuffle(): void {
    const deck = buildDailyShuffle({
      people: this.people.people().map((person) => ({
        person,
        follow: this.follow.followFor(person.slug),
      })),
      skipSlugs: this.skippedShuffleSlugs,
    });
    this.shuffleSuggestions = deck.suggestions;
    if (this.pickedShuffle && !this.shuffleSuggestions.some((item) => item.slug === this.pickedShuffle?.slug)) {
      this.pickedShuffle = null;
      this.reconnectDraft = null;
    }
  }

  pickShuffle(slug: string): void {
    const hit = this.shuffleSuggestions.find((item) => item.slug === slug);
    if (!hit) return;
    this.pickedShuffle = hit;
    this.reconnectDraft = buildLocalReconnectDraft(hit);
    this.notice = null;
    void this.people.select(slug);
  }

  skipShuffle(slug: string): void {
    skipShuffleWrites();
    this.skippedShuffleSlugs.add(slug);
    this.pickedShuffle = null;
    this.reconnectDraft = null;
    this.notice = null;
    this.rebuildShuffle();
  }

  dismissShuffle(): void {
    dismissShuffleWrites();
    this.pickedShuffle = null;
    this.reconnectDraft = null;
    this.skippedShuffleSlugs = new Set();
    this.shuffleSuggestions = [];
    this.panel = "none";
    this.notice = null;
  }

  async polishShuffleDraft(): Promise<void> {
    if (!this.pickedShuffle || !this.reconnectDraft) return;
    this.notice = null;
    const polished = await this.providers.polishReconnectDraft(this.pickedShuffle, this.reconnectDraft);
    if (polished) {
      this.reconnectDraft = polished;
      return;
    }
    this.notice = "Local draft is ready offline. Polish needs Grok or Gemini in Menu.";
  }

  async acceptShuffle(): Promise<void> {
    if (!this.reconnectDraft) return;
    const write = writesForAcceptedDraft(this.reconnectDraft);
    if (!write) return;
    await this.people.addNote(write.slug, write.title, write.body);
    this.pickedShuffle = null;
    this.reconnectDraft = null;
    this.skippedShuffleSlugs = new Set();
    this.shuffleSuggestions = [];
    this.panel = "none";
    this.notice = null;
  }

  onReconnectDraftChange(text: string): void {
    if (!this.reconnectDraft) return;
    this.reconnectDraft = { ...this.reconnectDraft, body: text };
  }

  async seedDemoShuffle(): Promise<void> {
    if (!this.demoMode) return;
    const drafts = DEMO_SHUFFLE;
    const people = this.people.people();
    if (!people.some((item) => item.title === drafts.first.title)) {
      const created = await this.people.createPerson({
        title: drafts.first.title,
        description: drafts.first.description,
        email: drafts.first.email,
      });
      await this.people.addNote(created.slug, drafts.first.noteTitle, drafts.first.noteBody);
    } else {
      const ada = this.people.people().find((item) => item.title === drafts.first.title);
      if (ada && ada.notes.length === 0) {
        await this.people.addNote(ada.slug, drafts.first.noteTitle, drafts.first.noteBody);
      }
    }
    const afterAda = this.people.people();
    if (!afterAda.some((item) => item.title === drafts.second.title)) {
      const bea = await this.people.createPerson({
        title: drafts.second.title,
        description: drafts.second.description,
        email: drafts.second.email,
      });
      await this.people.addNote(bea.slug, drafts.second.noteTitle, drafts.second.noteBody);
    } else {
      const bea = afterAda.find((item) => item.title === drafts.second.title);
      if (bea && bea.notes.length === 0) {
        await this.people.addNote(bea.slug, drafts.second.noteTitle, drafts.second.noteBody);
      }
    }
    this.skippedShuffleSlugs = new Set();
    this.openShuffle();
  }

  openCommitments(slug?: string): void {
    commitmentsOpenWrites();
    this.recordView(
      snapshotView({
        panel: "commitments",
        selectedSlug: slug || this.people.selected()?.slug || null,
      }),
    );
    this.menuOpen = false;
    this.panel = "commitments";
    this.fact = "none";
    this.notice = null;
    this.commitmentProposal = null;
    if (slug) {
      void this.people.select(slug);
    }
    if (this.demoMode && !this.commitmentSourceNote.trim()) {
      this.commitmentSourceNote = DEMO_COMMITMENTS.items[0].sourceBody;
    }
  }

  closeCommitments(): void {
    dismissCommitmentWrites();
    this.commitmentProposal = null;
    this.commitmentSourceNote = "";
    this.panel = "none";
    this.notice = null;
    if (this.people.selected()) this.selectCardSection("commitments");
  }

  commitmentPerson(): PersonView | null {
    return this.people.selected() ?? this.people.people()[0] ?? null;
  }

  proposeCommitmentsFromCard(): void {
    const person = this.commitmentPerson();
    if (!person) {
      this.notice = "Add a person first. Promises are extracted from a card already on disk.";
      return;
    }
    proposeCommitmentWrites();
    this.notice = null;
    void this.people.select(person.slug);
    this.commitmentProposal = proposeCommitmentsFromAcceptedNotes(person);
    if (!this.commitmentProposal.items.length) {
      this.notice = "No new promises on this card. Accept a note or capture that contains one, then propose.";
    }
  }

  proposeCommitmentsFromSource(): void {
    const person = this.commitmentPerson();
    const text = this.commitmentSourceNote.trim();
    if (!person) {
      this.notice = "Add a person first. Prompts include only that person.";
      return;
    }
    if (!text) return;
    proposeCommitmentWrites();
    this.notice = null;
    void this.people.select(person.slug);
    this.commitmentProposal = proposeCommitmentsFromText(person, text, "capture");
    if (!this.commitmentProposal.items.length) {
      this.notice = "No promise in that note. Try “I promised to…” or “I’ll…”.";
    }
  }

  toggleCommitmentItem(id: string, checked: boolean): void {
    if (!this.commitmentProposal) return;
    this.commitmentProposal = setCommitmentChecked(this.commitmentProposal, id, checked);
  }

  selectAllCommitmentItems(checked: boolean): void {
    if (!this.commitmentProposal) return;
    this.commitmentProposal = setAllCommitmentsChecked(this.commitmentProposal, checked);
  }

  allCommitmentsChecked(): boolean {
    return Boolean(
      this.commitmentProposal &&
        this.commitmentProposal.items.length > 0 &&
        this.commitmentProposal.items.every((item) => item.checked),
    );
  }

  commitmentHasChecked(): boolean {
    return Boolean(this.commitmentProposal?.items.some((item) => item.checked));
  }

  async acceptCommitments(): Promise<void> {
    if (!this.commitmentProposal) return;
    const writes = writesForAcceptedCommitments(this.commitmentProposal);
    for (const write of writes) {
      await this.people.addNote(write.slug, write.title, write.body);
    }
    this.commitmentProposal = null;
    this.commitmentSourceNote = "";
    this.notice = null;
  }

  dismissCommitmentProposal(): void {
    dismissCommitmentWrites();
    this.commitmentProposal = null;
    this.notice = null;
  }

  async markCommitmentDone(row: CommitmentRow): Promise<void> {
    const write = writesForDoneCommitment(row);
    if (!write) return;
    await this.people.addNote(write.slug, write.title, write.body);
    this.notice = null;
  }

  async dropCommitment(row: CommitmentRow): Promise<void> {
    dropCommitmentWrites();
    this.droppedCommitments.set(rememberDroppedCommitment(this.droppedCommitments(), row.id));
    await this.persistDroppedCommitments();
    this.notice = null;
  }

  async seedDemoCommitments(): Promise<void> {
    if (!this.demoMode) return;
    const draft = DEMO_COMMITMENTS;
    let ada = this.people.people().find((item) => item.title === draft.person.title);
    if (!ada) {
      ada = await this.people.createPerson({
        title: draft.person.title,
        description: draft.person.description,
        email: draft.person.email,
      });
    }
    const existingTitles = new Set(ada.notes.map((note) => note.title));
    for (const item of draft.items) {
      if (!existingTitles.has(item.sourceTitle)) {
        await this.people.addNote(ada.slug, item.sourceTitle, item.sourceBody);
        existingTitles.add(item.sourceTitle);
      }
      const title = commitmentTitle(item.what);
      if (!existingTitles.has(title)) {
        const dueDate = "dueDate" in item ? item.dueDate : undefined;
        await this.people.addNote(ada.slug, title, commitmentNoteBody({ what: item.what, dueDate }));
        existingTitles.add(title);
      }
    }
    this.openCommitments(ada.slug);
  }

  canRecordCapture(): boolean {
    return this.desktop && !this.demoMode && speechRecognitionAvailable();
  }

  openCapture(slug?: string): void {
    this.recordView(
      snapshotView({
        panel: "capture",
        selectedSlug: slug || this.people.selected()?.slug || null,
      }),
    );
    this.menuOpen = false;
    this.panel = "capture";
    this.fact = "none";
    this.notice = null;
    this.captureProposal = null;
    this.captureRequestedWithoutProvider = false;
    this.stopCaptureRecording();
    if (slug) {
      void this.people.select(slug);
    }
    if (this.demoMode && !this.captureNote.trim()) {
      this.captureNote = this.demoCaptureNote;
    }
    this.focusSoon(() => this.captureField()?.nativeElement);
  }

  showCaptureEmpty(): boolean {
    return showCaptureEmptyState({
      requested: this.captureRequestedWithoutProvider,
      demoMode: this.demoMode,
      hasProvider: Boolean(this.activeProvider()),
      busy: this.providers.busy(),
      proposalCount: this.captureProposal?.items.length ?? 0,
    });
  }

  async proposeCapture(): Promise<void> {
    const note = this.captureNote.trim();
    if (!note) return;
    this.notice = null;
    this.captureProposal = null;
    if (
      this.gateWithoutProvider(
        "Connect Grok in Menu → Providers first. There is no Skuffen cloud account.",
      )
    ) {
      this.captureRequestedWithoutProvider = true;
      return;
    }
    this.captureRequestedWithoutProvider = false;
    const source: CaptureSource = this.captureRecording ? "mic" : "paste";
    this.stopCaptureRecording();
    const items = await this.providers.captureNote(note);
    this.captureProposal = makeCaptureProposal(note, items, source);
    await this.follow.storeResearch(
      this.people.selected()?.slug ?? "",
      captureItemsAsSuggestions(this.captureProposal.items.map((entry) => entry.item)),
      {
        source: "capture",
        query: note.slice(0, 80),
        prompt: this.providers.lastPrompt() ?? undefined,
      },
    );
  }

  toggleCaptureItem(id: string, checked: boolean): void {
    if (!this.captureProposal) return;
    this.captureProposal = setCaptureChecked(this.captureProposal, id, checked);
  }

  selectAllCaptureItems(checked: boolean): void {
    if (!this.captureProposal) return;
    this.captureProposal = setAllCaptureChecked(this.captureProposal, checked);
  }

  deleteCaptureChoice(id: string): void {
    if (!this.captureProposal) return;
    this.captureProposal = deleteCaptureItem(this.captureProposal, id);
    void this.follow.rejectSuggestion(id);
  }

  allCaptureChecked(): boolean {
    return Boolean(
      this.captureProposal &&
        this.captureProposal.items.length > 0 &&
        this.captureProposal.items.every((item) => item.checked),
    );
  }

  captureHasChecked(): boolean {
    return Boolean(this.captureProposal?.items.some((item) => item.checked));
  }

  captureItemLabel(id: string): string {
    const item = this.captureProposal?.items.find((entry) => entry.id === id)?.item;
    return item ? captureLabel(item) : "";
  }

  async acceptCapture(): Promise<void> {
    if (!this.captureProposal) return;
    const plan = planAcceptedCapture(this.captureProposal, this.people.selected()?.title);
    if (!plan) return;
    const generatedBy = this.providers.actorForActive();
    for (const person of plan.people) {
      const existing = this.people.people().find((item) => item.title.toLowerCase() === person.title.toLowerCase());
      if (!existing) {
        await this.people.createPerson({ ...person, generatedBy });
      }
    }
    for (const note of plan.notes) {
      const slug =
        resolveCaptureNoteSlug(note.personTitle, this.people.people()) ??
        this.people.people().find((item) => item.title.toLowerCase() === note.personTitle.toLowerCase())?.slug;
      if (!slug) continue;
      await this.people.addNote(slug, note.title, note.body, generatedBy);
    }
    for (const entry of this.captureProposal.items) {
      await this.follow.acceptLocalOnly(entry.id);
    }
    this.captureProposal = null;
    this.captureNote = "";
    this.captureRequestedWithoutProvider = false;
    this.panel = "none";
    this.notice = null;
    this.stopCaptureRecording();
  }

  dismissCapture(): void {
    const pending = this.captureProposal;
    this.stopCaptureRecording();
    this.captureProposal = null;
    this.captureRequestedWithoutProvider = false;
    this.panel = "none";
    this.notice = null;
    void dismissCaptureProposal();
    if (pending) {
      for (const entry of pending.items) {
        void this.follow.rejectSuggestion(entry.id);
      }
    }
  }

  startCaptureRecording(): void {
    if (!this.canRecordCapture() || this.captureRecording) return;
    const host = globalThis as typeof globalThis & {
      SpeechRecognition?: new () => SpeechSession;
      webkitSpeechRecognition?: new () => SpeechSession;
    };
    const Ctor = host.SpeechRecognition || host.webkitSpeechRecognition;
    if (!Ctor) {
      this.notice = "Mic needs a desktop WebView that can transcribe locally. Paste a note instead.";
      return;
    }
    this.notice = null;
    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (event) => {
      const spoken = transcriptFromSpeechResults(event.results);
      if (spoken) this.captureNote = spoken;
    };
    recognition.onerror = (event) => {
      this.notice = event.error === "not-allowed" ? "Mic permission denied. Paste a note instead." : "Mic stopped. Paste a note if needed.";
      this.stopCaptureRecording();
    };
    recognition.onend = () => {
      this.captureRecording = false;
      this.captureSpeech = dropCaptureAudio(this.captureSpeech);
    };
    this.captureSpeech = recognition;
    this.captureRecording = true;
    recognition.start();
  }

  stopCaptureRecording(): void {
    this.captureRecording = false;
    this.captureSpeech = dropCaptureAudio(this.captureSpeech);
  }

  async acceptMemoryFact(row: PendingMemoryFact): Promise<void> {
    if (row.slug) {
      await this.people.select(row.slug);
      await this.accept(row.suggestion);
      return;
    }
    if (!row.query) return;
    const proposal = proposeNameResearch(row.query, [row.suggestion]);
    const plan = planAcceptedNameProposal(proposal);
    if (!plan) return;
    const generatedBy = row.suggestion.generatedBy ?? this.providers.actorForActive();
    const created = await this.people.createPerson({ ...plan.person, generatedBy, sources: sourcesForSuggestion(row.suggestion) });
    await this.applyExtras(created.slug, plan.extras, generatedBy);
    await this.follow.acceptLocalOnly(row.suggestion.id);
  }

  async acceptMemoryGroup(group: PendingMemoryGroup): Promise<void> {
    const selected = group.facts.filter((fact) => this.checkedSuggestionIds.has(fact.id));
    if (group.slug) {
      for (const fact of selected) {
        await this.acceptMemoryFact(fact);
      }
      this.panel = "none";
      return;
    }
    if (!group.query || selected.length === 0) return;
    const proposal = proposeNameResearch(
      group.query,
      selected.map((fact) => fact.suggestion),
    );
    const plan = planAcceptedNameProposal(proposal);
    if (!plan) return;
    const facts = selected.map((entry) => entry.suggestion);
    const generatedBy = facts.find((item) => item.generatedBy)?.generatedBy ?? this.providers.actorForActive();
    const sources = facts.filter((item) => item.kind === "field").flatMap(sourcesForSuggestion);
    const created = await this.people.createPerson({ ...plan.person, generatedBy, sources });
    await this.applyExtras(created.slug, plan.extras, generatedBy);
    for (const fact of selected) {
      await this.follow.acceptLocalOnly(fact.id);
    }
    this.panel = "none";
  }

  async dismissMemoryGroup(group: PendingMemoryGroup): Promise<void> {
    for (const fact of group.facts) {
      const next = new Set(this.checkedSuggestionIds);
      next.delete(fact.id);
      this.checkedSuggestionIds = next;
    }
    await this.follow.dismissProposal(group.proposalId);
    if (this.nameProposal?.query && this.nameProposal.query === group.query) {
      this.nameProposal = null;
    }
  }

  async unfollowFromMemory(slug: string): Promise<void> {
    await this.follow.setFollow(slug, false);
  }

  trustLabel(trust: string): string {
    return trust === "hostile-web" ? "Public web — hostile until Accept" : "Local ask";
  }

  async exportPlain(): Promise<void> {
    await this.people.exportPlain();
  }

  async checkForUpdate(): Promise<void> {
    await this.updates.check();
  }

  async installUpdate(): Promise<void> {
    await this.updates.install();
  }

  async chooseProvider(provider: ProviderId): Promise<void> {
    await this.providers.setPreferred(provider);
  }

  async saveGrokKey(): Promise<void> {
    if (this.grokKey.trim()) {
      await this.providers.saveGrokApiKey(this.grokKey);
      this.grokKey = "";
    }
  }

  async saveGeminiKey(): Promise<void> {
    if (this.geminiKey.trim()) {
      await this.providers.saveGeminiApiKey(this.geminiKey);
      this.geminiKey = "";
    }
  }

  personCue(person: PersonView): string {
    const bits: string[] = [];
    const detail = this.search().details.get(person.slug) || person.description;
    if (detail) bits.push(detail);
    if (this.self.isSelf(person.slug)) bits.push("This is me");
    if (this.follow.followFor(person.slug)) bits.push("Followed");
    const related = relationCue(person);
    if (related) bits.push(related);
    const proposed = this.follow.suggestionsFor(person.slug).length;
    if (proposed) bits.push(`${proposed} proposed`);
    return bits.join(" · ");
  }

  personPhotoUrl(person: PersonView): string | null {
    const fromProfile = personListPhotoUrl(person.imageSrc ?? person.image);
    if (fromProfile) return fromProfile;
    const photo = person.photos[0];
    return personListPhotoUrl(photo?.listSrc ?? photo?.resource);
  }

  hasProfilePhoto(person: PersonView): boolean {
    return Boolean(person.image && personListPhotoUrl(person.imageSrc));
  }

  canOfferDiorama(person: PersonView): boolean {
    return this.hasProfilePhoto(person) && !personHasDiorama(person);
  }

  openProfilePreview(person: PersonView): void {
    this.openImagePreview(this.personPhotoUrl(person), {
      title: person.title,
      diorama: this.canOfferDiorama(person),
    });
  }

  openPhotoPreview(person: PersonView, photo: PersonView["photos"][number]): void {
    this.openImagePreview(photo.listSrc, {
      title: photo.title,
      diorama: this.isProfilePhoto(person, photo) && this.canOfferDiorama(person),
    });
  }

  openImagePreview(src: string | null | undefined, options?: { title?: string; diorama?: boolean }): void {
    const local = previewImageSrc(src);
    if (!local) return;
    this.personMenu = null;
    this.imagePreview = {
      src: local,
      title: options?.title,
      diorama: Boolean(options?.diorama),
    };
  }

  closeImagePreview(): void {
    this.imagePreview = null;
  }

  makeSelectedDiorama(): void {
    const slug = this.people.selected()?.slug;
    if (slug) void this.makeDiorama(slug);
  }

  openPersonMenu(event: MouseEvent, person: PersonView): void {
    event.preventDefault();
    event.stopPropagation();
    const width = 220;
    const height = 52;
    const pad = 8;
    const x = Math.max(pad, Math.min(event.clientX, window.innerWidth - width - pad));
    const y = Math.max(pad, Math.min(event.clientY, window.innerHeight - height - pad));
    this.personMenu = { slug: person.slug, x, y };
  }

  closePersonMenu(): void {
    this.personMenu = null;
  }

  async makeDiorama(slug: string): Promise<void> {
    this.closePersonMenu();
    this.closeImagePreview();
    if (this.dioramaBusy) return;
    if (!this.demoMode && !this.providers.grokConnected()) {
      this.notice = DIORAMA_NEEDS_GROK;
      this.openProviders();
      return;
    }
    await this.openBySlug(slug);
    const person = this.people.selected();
    if (!person || person.slug !== slug) {
      this.actionError = "Could not open that card.";
      return;
    }
    if (personHasDiorama(person)) return;
    const sourceResource = person.image;
    const source = sourceResource ? await this.people.readPhotoBytes(sourceResource) : null;
    if (!source) {
      this.actionError = DIORAMA_NEEDS_PHOTO;
      this.notice = null;
      return;
    }
    this.actionError = null;
    this.notice = DIORAMA_PROGRESS;
    this.dioramaBusy = true;
    try {
      const mime = sniffImageMime(source) ?? undefined;
      const bytes = await this.providers.imagineDiorama(source, mime);
      if (!bytes) {
        this.actionError = this.providers.error() || "Could not make a 3D clay diorama.";
        this.notice = null;
        return;
      }
      const ext = extensionForMime(sniffImageMime(bytes) ?? mime ?? "image/png");
      await this.people.setProfileImage(slug, {
        fileName: dioramaPhotoFileName(ext),
        bytes,
        title: DIORAMA_PHOTO_TITLE,
        generatedBy: this.providers.actorForImagine(),
      });
      this.notice = null;
      this.selectCardSection("photos");
    } catch (error) {
      this.actionError = error instanceof Error ? error.message : "Could not save the diorama.";
      this.notice = null;
    } finally {
      this.dioramaBusy = false;
    }
  }

  initials(title: string): string {
    return title
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toUpperCase();
  }

  providerLabel(): string {
    return this.activeProvider() === "gemini" ? "Gemini" : "Grok";
  }

  grokChipConnected(): boolean {
    return this.providers.grokConnected();
  }

  private focusSoon(getEl: () => HTMLElement | undefined): void {
    requestAnimationFrame(() => getEl()?.focus());
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return target.isContentEditable;
  }

  private cycleMenuFocus(event: KeyboardEvent): void {
    const sheet = this.menuSheet()?.nativeElement;
    if (!sheet) return;
    const nodes = Array.from(
      sheet.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ),
    ).filter((el) => el.tabIndex !== -1 && !el.hasAttribute("disabled"));
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !sheet.contains(active))) {
      event.preventDefault();
      last.focus();
      return;
    }
    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function blankPlaceDraft() {
  return {
    title: "",
    notes: "",
    address: "",
  };
}

function blankDraft() {
  return {
    title: "",
    description: "",
    givenName: "",
    familyName: "",
    email: "",
    phone: "",
    body: "",
  };
}

function stem(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "") || fileName;
}

function cssAttr(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}
