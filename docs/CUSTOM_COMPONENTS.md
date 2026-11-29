# Самописные компоненты интерфейса AchieveTogether

> Каталог существующих React-компонентов и UI-обвязок в `one4sv/AT`. Подготовлен по исходникам актуального `main`. Это карта переиспользования, а не замена описания пропсов в TypeScript.
>
> **Перед созданием поля, списка, переключателя, модалки, меню, композера или загрузчика обязательно найти готовый компонент здесь и перечитать его исходник, связанные SCSS и пример использования.** Не заменять собственный компонент нативным элементом или новой реализацией только потому, что так быстрее. При реальной необходимости новой реализации объяснить отличие.

Смежные правила: [RELEASE_QA.md](RELEASE_QA.md), [CODE_STYLE.md](CODE_STYLE.md), [SCSS_GUIDE.md](SCSS_GUIDE.md), [CONTINUE.md](CONTINUE.md), [AGENTS.md](../AGENTS.md). Главные каталоги — `src/components/ts/`, `src/components/ts/utils/`, `src/components/modules/`, `src/components/hooks/`. Контейнеры конкретных страниц находятся в `src/pages/`.

**Универсальный список подсказок:** `src/components/ts/EntitySuggestionList.tsx` и `src/scss/entitySuggestionList.scss`. Он принимает список элементов с `id`/`label`/`icon`/`description`, индикатор выбранного, обработчики выбора и предпросмотра. Подходит для будущих `@`, сущностей и поиска: не создавать отдельные JSX-списки для пользователей, активностей и планов. Используется для `/act`, `/do`, `/set`, `/settings`, команд отправки объектов и упоминаний. Опциональный `loading` выводит четыре неинтерактивные строки с `.skeletonLine` из `Loading.scss` в том же портале; `aria-busy` сообщает о загрузке.

## Быстрый выбор компонента

| Нужен элемент | Использовать | Исходник / стили |
| --- | --- | --- |
| Выпадающий список вариантов | **`SelectList`** | `src/components/ts/SelectList.tsx`, `src/scss/SelectList.scss`, `src/scss/_mixins.scss` → `@mixin selectList` |
| Выбор ровно одного режима из нескольких строк | **`RadioGroup`** | `src/components/ts/RadioGroup.tsx`, `src/scss/radioGroup.scss` |
| Изменение числового значения перетаскиванием | **`SeekBar`** | `src/pages/Settings/components/SeekBar.tsx`, `src/pages/Settings/scss/seekbar.scss` |
| Переключение вкладок с движущимся индикатором | **`Selector`** | `src/components/ts/Selector.tsx`, `src/scss/selector.scss` |
| Переключатель on/off | **`Toggler`** | `src/components/ts/Toggler.tsx`, `src/scss/toggler.scss` |
| Квадратный чекбокс | **`Checkbox`** | `src/components/ts/utils/Checkbox.tsx`, `src/scss/Checkbox.scss` |
| Выбор тега активности | **`TagSelector`** | `src/components/ts/TagSelector.tsx`, `src/components/ts/tags.ts` |
| Выбор дней недели | **`DayChanger`** | `src/components/ts/DayChanger.tsx` |
| Ввод календарной даты | **`CalendarInput`** | `src/components/ts/CalendarInput.tsx`; обёртка над `react-datepicker` |
| Заголовок календаря с месяцем и годом | **`DatePickerHeader`** | `src/components/ts/DatePickerHeader.tsx` |
| Автоувеличивающееся текстовое поле | **`TA`** / **`AutoDesc`** | `src/components/ts/TA.tsx` / `src/components/ts/utils/AutoDesc.tsx` |
| Полный ввод текста с файлами и emoji | **`Composer`** | `src/components/ts/Composer.tsx`, `src/scss/Composer.scss` |
| Кнопка/панель emoji | **`EmojiButton`**, **`EmojiBar`** | `src/components/ts/utils/EmojiButton.tsx`, `EmojiBar.tsx`, `src/scss/emojiBar.scss` |
| Превью прикреплённых файлов | **`MediaDraft`** | `src/components/ts/MediaDraft.tsx`, `src/scss/MediaDraft.scss` |
| Нижняя область страницы с возвратом | **`PageBottom`** | `src/components/ts/PageBottom.tsx`, `src/scss/PageBottom.scss` |
| Карточка чата в боковом меню | **`Contact`** | `src/components/ts/Contact.tsx`, `src/scss/SM/contactsList.scss` |
| Карточка активности | **`Habit`** | `src/components/ts/Habit.tsx` |
| Контекстное меню | **`ContextMenu`** + `useContextMenu` | `src/components/ts/ContextMenu/`, `src/components/context/ContextMenuContext.tsx` |
| Модальное окно | **`Blackout`** + зарегистрированный модуль | `src/components/ts/Blackout.tsx`, `src/components/modules/ModuleMap.ts` |
| Просмотр фотографии/галереи | **`ImgPrev`** + `useImagePreview` | `src/components/modules/ImgPrev.tsx`, `src/components/hooks/utils/useImagePreview.ts` |
| Подтверждение внешней ссылки | **`LinkConfirm`** + `useOpenLink` | `src/components/modules/LinkConfirm.tsx`, `src/components/hooks/utils/useOpenLink.ts` |
| QR аккаунта или приглашения в беседу | **`ShareAcc`** | `src/components/modules/ShareAcc.tsx`, `src/components/modules/scss/ShareAccDiv.scss` |
| Индикатор загрузки | **`Loader`**, **`LoaderSmall`**, **`MinLoader`** | `src/components/ts/Loader.tsx`, `LoaderSmall.tsx`, `MinLoader.tsx`, `src/scss/Loading.scss` |
| Скелетон загрузки | **`Skeleton`** | `src/components/ts/Skeleton.tsx`, `src/scss/Loading.scss` |
| Уведомление | **`Notification`** через `useNote` | `src/components/ts/Notification.tsx`, `src/components/context/NoteContext.tsx` |
| Подсветка текста поиска и ссылки | **`HighlightText`** | `src/components/ts/HighlightText.tsx` |
| Декоративная SVG-иллюстрация секции | **`SectionArt`** | `src/components/ts/SectionArt.tsx`, `src/scss/SectionArt.scss` |
| Сообщение о стадии разработки | **`BetaNotice`** / **`BetaArt`** | `src/components/ts/BetaNotice.tsx` / `BetaArt.tsx` |

## 1. Поля выбора и переключатели

### `SelectList` — свой выпадающий список (ПРИОРИТЕТ)

Выпадающий список `SelectList` рендерится в `document.body` через `.selectListPortalRoot`. Для всех SL, старых и новых, общий popup использует 90% `--bgc`, `blur(9px)` и Safari-префикс. Миксин `selectList` наследует это оформление; локальные варианты не должны возвращать непрозрачный фон. Геометрия поля, элементов и размещение сохраняются. `Blackout` обязан считать нажатие внутри этого портала внутренним действием модалки, а не кликом по фону; выбор не закрывает форму. Для последовательного добавления нескольких связей новый объект добавляется при `onChange`, затем поле сбрасывается для следующего выбора.

Открытый `SelectList` выводит список через портал и привязывает его к видимой области поля. Стрелка ChevronDown имеет размер 22px и центрируется по вертикали поля независимо от смещения старого миксина. Если снизу не хватает места, а сверху его больше, применяется `.openUp`. Высота ограничена доступным местом с учётом `visualViewport` и перекрывающих панелей. При прокрутке страницы и изменении размеров положение пересчитывается, список прокручивается внутри.

Файл: `src/components/ts/SelectList.tsx`. Примеры: `src/pages/HabitPage/components/HabitInfo/HabitSettings.tsx`, `src/components/modules/PermissionsSettings.tsx`. Стили **не встроены в компонент**: конкретный `className` должен оформляться через `@include var.selectList(...)` из `src/scss/_mixins.scss`, затем локально донастраиваться.

Реальные пропсы:
- `className: string` — обязательный CSS-класс, определяющий внешний вид;
- `arr: { label: string; value: string }[]` — варианты;
- `selected?: string | number` — выбранное значение; для корректного отображения должно совпадать с `arr[].value` (строкой);
- `onChange?: (value: string) => void` или `extraFunction?: (value: string) => void` — реакция на выбор;
- `prop?` — альтернативный setter состояния; не передавать одновременно несколько обработчиков без причины;
- `placeholder?`, `id?`, `chevron?`, `hide?`, `showSelected?`, `showOnly?`, `readOnly?`.

Пример:
```tsx
<SelectList
    className="redHabitSL"
    arr={[
        { label: "У каждого своё", value: "personal" },
        { label: "Общее для всех", value: "shared" }
    ]}
    selected={mode}
    onChange={setMode}
/>
```

**Особенности реализации:** `readOnly` управляет только редактируемостью текстового `input` и по умолчанию включён — это **не** запрет выбирать вариант. `showOnly` скрывает варианты и используется в существующем коде для режима только чтения. `hide` управляет закрытием при клике снаружи, `showSelected` — наличием текущего варианта в списке. Компонент сам хранит `showList` и `selectedLabel`; проверяйте, как он ведёт себя при изменении `selected` и при пустом значении. Для `Без роли` можно включать пункт с `value: ""`. Не добавлять рядом нативный `<select>`.

Оформление: найти стиль готового варианта `.redHabitSL` в `src/pages/HabitPage/scss/redHabit.scss`, `.rolesModalSelect` в `src/components/modules/scss/PermissionsDiv.scss` или другой подходящий вариант. Важно проверить `position`, `z-index`, `overflow` и границы прокручиваемой модалки: список не должен обрезаться или перекрывать соседние панели. Все обычные скругления — 24px; не задавать новый шрифт/`font-weight`.

### `RadioGroup`

Файл: `src/components/ts/RadioGroup.tsx`; стили: `src/scss/radioGroup.scss`. Выбор одного из режимов (например, видимость, доступ к совместной активности). Пропсы: `list` (элементы с `label`, `value` и необязательным `icon`), `val` (текущее значение), `newVal?` (обработчик), `disabled?`, обязательный `id` (используется как `data-setting-id`).

```tsx
<RadioGroup
    id="completion_mode"
    list={[
        { label: "У каждого своё", value: "personal" },
        { label: "Общее для всех", value: "shared" }
    ]}
    val={completionMode}
    disabled={saving}
    newVal={setCompletionMode}
/>
```

Не заменять нативными `<input type="radio">` или новым списком кнопок. Обратите внимание: в текущем коде `disabled` блокирует клики через CSS (`pointer-events: none`), а не через обработчик JS.

### `Selector`

Файл: `src/components/ts/Selector.tsx`; стили: `src/scss/selector.scss`. Горизонтальный переключатель с анимированным индикатором. Принимает `arr: { label, icon?, value, func }[]` и `selected`. Работает с `useSideMenu` и флагами `dontHandle` / `dontHandleOther`. Не переписывать управление касаниями: удержание 350 мс, перемещение, освобождение и отмена уже реализованы.

### `SeekBar` — единственный штатный числовой ползунок

**Исходник:** `src/pages/Settings/components/SeekBar.tsx`; **стили:** `src/pages/Settings/scss/seekbar.scss`. Примеры реального использования — `src/pages/Settings/components/BackgroundEffectsSettings.tsx`, `ContourPatternPicker.tsx`, `src/components/modules/BgHandler.tsx`. Дополнительное описание и взаимодействие со слайдерами — [SLIDERS.md](SLIDERS.md), раздел 13.

**Пропсы (сверены с `SeekBarInterface`):**

- `min: number`, `max: number`, `value: number` — обязательны, контролируемое значение.
- `onChange?: (value: number) => void` — изменение значения во время перетаскивания.
- `step?: number` — шаг, по умолчанию `1`; квантование происходит относительно `min`, с округлением до 4 знаков.
- `unit?: string` — единица измерения внутри самого ползунка (`px`, `×`, `%`).
- `disabled: boolean` и `id: string` — **обязательны**. `id` попадает в `data-setting-id`.

Пример, аналогичный текущим настройкам фона:

```tsx
<SeekBar
    id="backgroundSpeed"
    min={0}
    max={3}
    step={0.25}
    value={bgEffects.speed ?? 1}
    unit="×"
    disabled={!motionAvailable}
    onChange={speed => update({ ...bgEffects, speed })}
/>
```

**Поведение:** `pointer capture` во время перетаскивания, `hover`-предпросмотр значения на ПК, `drag`-подпись актуального значения, завершение/`cancel` освобождают владение жестом. Компонент использует `useSideMenu`, `dontHandleOther` и `setDontHandle`, чтобы свайп SideMenu не происходил одновременно с изменением числа. На мобильных поддерживается touch-перетаскивание; нельзя создавать отдельную реализацию с чужим обработчиком касаний. Цвета — текущая тема, активная дорожка `accent → grad`, `disabled` визуально приглушён.

**Обязательное правило:** при необходимости управляемого числового ползунка переиспользовать `SeekBar`, а **не** голый `<input type="range">` и не его самодельную копию. Подпись настройки содержит только название; число с единицей измерения уже показывается рядом с ползунком при hover/drag, его нельзя дублировать возле заголовка. Для простого индикатора выполнения использовать `progressbar` или существующую дорожку, **не** интерактивный `SeekBar`.

**Цели AT:** при первоначальном создании цели **не нужен ни нативный `range`, ни `SeekBar`** — прогресс начинается с нуля. Позднее изменение вручную в уже созданной цели может использовать `SeekBar`, если оно действительно нужно в согласованном UX.

### `Toggler` и `Checkbox`

`Toggler`: `state`, `setState?`, `onToggle?`, `funcToggle?`, `disable?`, `stopPropagation?`. Для булевых настроек. `Checkbox`: `state`, `setState?`, `func?`, `funcNoVal?`, `disable?`. Для нескольких независимых выбранных значений.

**Важно:** если переключатель вложен в кликабельную строку, проверить всплытие события: не должно быть двойного переключения. Не добавлять другой switch, если можно использовать эти компоненты. Для семантики доступности в новом коде отдельно проверять клавиатуру и доступные названия, не считать `div` автоматически полноценным `button`.

### `TagSelector`, `DayChanger`, `CalendarInput`

`TagSelector`: `selectedTag`, `setSelectedTag`, `showOnly?`; список тегов уже определён в `src/components/ts/tags.ts`. `DayChanger`: `chosenDays`, `toggleDay`, `showOnly?`, `chosenArr?` — кнопки дней недели. `CalendarInput`: `value?: Date | null`, `onChange`, `maxDate?`, `minDate?`, `placeholder?`, `className?`, `id?`, `readOnly?`; обёртка использует `react-datepicker`, ввод даты — `ДД.ММ.ГГГГ`. `DatePickerHeader` — готовая навигация по месяцу/году в календаре.

## 2. Текст, файлы и emoji

- **`TA`** (`src/components/ts/TA.tsx`): автоизменение высоты текстового поля. Наследует обычные `textarea`-props, дополнительно `taRef?`, `onSend?`, `onFiles?`, `minHeight?` (по умолчанию 5 vh), `maxHeight?` (по умолчанию 50 vh), `fitCssMinHeight?` (по умолчанию выключен; чат и мобильные комментарии используют CSS-минимум, сохраняют высоту пустого поля и одной строки и игнорируют округление scrollHeight на 1px). При `onSend` Enter отправляет, Shift+Enter создаёт новую строку; учитывается IME. `onFiles` обрабатывает файлы из буфера обмена. Использовать для ввода сообщений/комментариев вместо голого `textarea`, если нужен такой сценарий.
- **`AutoDesc`** (`src/components/ts/utils/AutoDesc.tsx`): компактное автоувеличивающееся поле описания. `value?`, `defaultValue?`, `onChange?`, `readOnly?`, `className?`, `maxLength?` (в планах — 1200 символов и видимый счётчик). Не путать с `TA`.
- **`Composer`** (`src/components/ts/Composer.tsx`, `src/scss/Composer.scss`): готовая строка/панель написания текста. Обязательны `text`, `setText`, `files`, `setFiles`, `placeholder`, `onSend`, `sendLabel`. Также поддерживаются `media/setMedia`, `disabled`, `onBack`, `action`, `reply/onCancelReply` и `inlineAttach`. Содержит `TA`, отправку, вложения, emoji, drag/drop, предпросмотр. Для нового чата/комментариев/редактора сначала проверить, применим ли он.
- **`MediaDraft`** (`src/components/ts/MediaDraft.tsx`): `files`, `media?`, `onRemove(index)`, `disabled?`. Показывает вложения и умеет открывать изображения через `useImagePreview`. Для локальных файлов освобождает `URL.createObjectURL` при очистке.
- **`EmojiButton`** (`src/components/ts/utils/EmojiButton.tsx`): `taRef`, `open`, `setOpen`, `disabled?`. **`EmojiBar`** (`src/components/ts/utils/EmojiBar.tsx`): `taRef`, `setText`, `showEmojiBar`, `setShowEmojiBar`, `cn?`, `emojiPos?`, `emojiRef?`. Вставляет emoji в позицию курсора; учитывает мобильную клавиатуру и `visualViewport`. Не создавать ещё одну панель emoji.
- **`PageBottom`** (`src/components/ts/PageBottom.tsx`): `children?`, `innerRef?`, `onBack?`, `className?`. Нижняя область страницы; иконка возврата появляется при переданном `onBack`.
- **`HighlightText`** (`src/components/ts/HighlightText.tsx`): `text` и `search`. Подсвечивает совпадения, ссылки открывает через `useOpenLink` с подтверждением внешних адресов.

## 3. Контакты, активности и меню

- **`Contact`** (`src/components/ts/Contact.tsx`) — готовая **карточка чата** для бокового меню: принимает `contact`, отображает аватар, имя, последнее сообщение, статус прочтения/набора и действия. Это не универсальный пользовательский picker. Для поиска/выбора контактов в модалках также проверять `src/components/modules/HabitParticipantPicker.tsx`, `src/components/modules/scss/CreateChat.scss` и существующие `.createChatContact` / `.contactsUser.active`.
- **`Habit`** (`src/components/ts/Habit.tsx`) — карточка активности. Перед созданием похожей карточки проверить его пропсы и отображение `isMyAcc`, `id`, `onSelect` в реальных местах использования.
- **`SideMenu`** (`src/components/ts/SM/SideMenu.tsx`) и связанные `ContactsList`, `HabitsList`, `AccountList`, `SpotsList` — уже существующая система боковой навигации и горизонтальных жестов. Не создавать отдельную копию сайдбара.
- **`ContextMenu`** (`src/components/ts/ContextMenu/ContextMenu.tsx`) — единый рендерер контекстных меню. Открывается через `useContextMenu.openMenu(x, y, point, options, ...)`. Типы меню определены в `src/components/ts/ContextMenu/menus/` (активность, чат, пост, сообщение, участник, медиа и другие). `closeMenu` закрывает его. `ContextMenuContext` устанавливает общий обработчик долгого нажатия для элементов с `data-context-menu`. Текущее удержание — 350 мс, отмена при движении больше 10 px. Сверять одинаковые действия для обычного клика, ПКМ и мобильного long-press.
- `src/components/ts/ContextMenu/MobileContextMenu.tsx` **сейчас пустой**. Не считать его готовой альтернативой основному меню.

## 4. Модалки, подтверждения, QR и просмотр изображений

**Единственная система модалок**: `Blackout` (`src/components/ts/Blackout.tsx`), `BlackoutContext`, `useBlackout` и регистрация в `src/components/modules/ModuleMap.ts`.

Пример открытия существующего модуля:

```tsx
const { setBlackout } = useBlackout();

setBlackout({
    seted: true,
    module: "ShareAcc",
    options: {
        nick: user.nick,
        url: user.avatar_url ?? undefined
    }
});
```

Закрытие: `setBlackout({ seted: false })`. `Blackout` уже управляет затемнением, стеком окон, кликом снаружи и мобильным свайпом. На мобильном `.mobileBar` рендерится оболочкой `.blackoutModule`, а **не** внутри компонента модалки. Не рисовать вторую полоску. Не добавлять в каждую модалку `×` или «Отмена» автоматически: ориентироваться на требование конкретного окна. В частности, в `PermissionsSettings` пользователь не хочет дополнительных кнопок закрытия; «Назад» предназначена только для внутреннего экрана.

Имеющиеся модули в `ModuleMap`:
- `ConfirmAction` — подтверждение действия с `blackout.confirmAction` (`title`, `description`, `label?`, асинхронная `run`);
- `Delete` / `DeleteConfirm` — существующие сценарии удаления;
- `ShareAcc` — общий QR аккаунта и приглашения в беседу. Для беседы передать в `options` готовую `link` и `url` аватара; не создавать второй QR. QR-контейнер не сжимается во flex-колонке, аватар имеет ширину 30% и aspect-ratio 1, без процентной высоты;
- `ImgPrev` — полноэкранный просмотр изображений, галерея, навигация; предпочтительно вызывать через `useImagePreview(files)`;
- `LinkConfirm` — предпросмотр и подтверждение внешних ссылок; предпочтительно вызывать через `useOpenLink`, который внутренние маршруты открывает напрямую;
- `PermissionsSettings` — **специальная** модалка «Права и роли»; файл `src/components/modules/PermissionsSettings.tsx`, стили `src/components/modules/scss/PermissionsDiv.scss`. Два экрана, сохранение настроек, **`SelectList` для выбора ролей**;
- `HabitParticipantPicker`, `HabitCollaborationSettings`, `HabitCreateChat`, `HabitDayActivityHistory`, `HabitTaskEditor` — готовые модалки совместной активности;
- `CreateChat`, `ChatWithInfo`, `Redirecting`, `RedirectMesses`, `PostSettings`, `AddHabit`, `Table` и остальные перечислены в `ModuleMap.ts`.

**Визуальный стандарт:** корень модалки использует `background: var(--mc)` и `backdrop-filter: blur(var(--blur))` с `-webkit-backdrop-filter`. Не ставить `var(--bgc)` на весь модальный контейнер: этот токен нужен для непрозрачного фона приложения или раскрывающегося списка, когда необходимо перекрыть текст за ним. На мобильном — полная ширина и без боковых зазоров. Подробно: [SCSS_GUIDE.md](SCSS_GUIDE.md#7-модалки-вложенность-слайдеры).

**Новая модалка:** сначала проверить существующую, затем использовать `Blackout`, добавить модуль в `ModuleMap` и локальный SCSS. Не создавать отдельный `position: fixed`-оверлей поверх `Blackout`. На мобильном: полная ширина, safe-area, скролл только у контента, нижние кнопки не должны уезжать за экран. Для слайдов: область просмотра `overflow: hidden`, панели имеют `flex: 0 0 100%`, сдвиг `translateX(-100%)`; не центрировать двойной контейнер через конфликтующий mixin/`transform`.

## 5. Загрузка, обратная связь, визуальные компоненты

- `Loader` — крупная загрузка, `LoaderSmall` и `MinLoader` — компактные; все используют существующие стили `Loading.scss`.
- `Skeleton` — `type?: "list" | "feed" | "habit" | "chat" | "profile"`, `count?` и `overview?`. Использовать для начальной загрузки списков/страниц вместо пустого состояния, которое может выглядеть как отсутствие данных.
- `Notification` вызывается через `useNote.showNotification(type, text)`; не писать новый toast для каждой формы. Проверять актуальный тип `useNote`.
- `SectionArt` — тематические SVG для разделов; `theme?` (варианты определены типом `ArtTheme`, включая уникальный `roadmap`), `section?`, `mini?`. Иллюстрация дорожной карты через `RoadmapArt` использует общую рамку, палитру и анимации `SectionArt`, а не собственные стили. `BetaNotice` и `BetaArt` — штатное предупреждение о ранней стадии разработки.
- `Header`, `Post`, `PageBottom`, `SideMenu` и компоненты конкретных страниц тоже самописные. Они **не обязательно универсальны**: перед переносом проверить состояние/контексты и все связанные CSS-классы.

## 6. Самописные хуки — часть контракта компонентов

Для модалки: `useBlackout`. Для уведомлений: `useNote`. Для контекстного меню: `useContextMenu`. Для внутренних и внешних ссылок: `useOpenLink`. Для изображений: `useImagePreview`. Для выбора режимов/боковой панели: `useSideMenu`. Для совместной активности: `useTheHabit`, `useGroup` и `useHabitMembers` (последний расположен рядом с `HabitInfo`). Для чатов и вложений: `useChat`, `useDrop`, `useMessages`.

Не делать самостоятельное состояние для данных, которые уже предоставляются соответствующим провайдером, если это создаст расхождение. Учитывать расположение провайдеров относительно `Routes` — параметры маршрутов, получаемые дочерними элементами, нельзя автоматически ожидать у глобального провайдера.

## 7. Стили, ограничения и порядок работы

1. Найти компонент в этом каталоге, открыть актуальный `.tsx` и все используемые `.scss` / миксины; проверить реальное использование в коде, включая `@media`.
2. Сначала переиспользовать компонент. Если нужна другая компоновка — передать `className` или добавить локальный вариант SCSS, а не копировать логику.
3. Использовать CSS-токены проекта (`--mc`, `--tc`, `--interact`, `--accent`, `--grad`, `--borderWh`, `--menuButtHover` и др.). Новые размеры геометрии — преимущественно `vw`/`dvh`, типовые скругления — **24px**.
4. **Не добавлять и не переопределять `font-weight`**. Не менять порядок импортов, структуру чужого JSX и стили за пределами задачи без необходимости.
5. Для `SelectList` помнить о `@mixin selectList(...)`, `z-index`, `overflow`, выпадающем списке и мобильной клавиатуре. Нативный `<select>` не подменяет готовый компонент.
6. Проверять доступность: `aria-label`, `focus-visible`, управление с клавиатуры, реальное поведение `disabled`. Не путать CSS-блокировку с серверной проверкой прав.
7. Проверять длительный текст, пустой список, загрузку и ошибку; на ПК и на мобильном — с открытым выпадающим списком, скроллом, свайпом и safe-area.
8. Изменения React/SCSS проверять через `npm run build`. После коммита проверить Vercel по новому SHA; для серверных API — Render. Не объявлять проверенным сценарий под пользователем, если его не тестировали.

## 8. Перед добавлением нового компонента

- Убедиться, что нужного уже нет в `src/components/ts`, `utils`, `modules` или компонентах страниц.
- Для новой переиспользуемой сущности определить интерфейс пропсов, место хранения состояния и существующую тему/SCSS.
- Если новый компонент действительно добавлен или изменён контракт старого, **обновить этот каталог в том же коммите**: путь, назначение, основные пропсы, стили, способ использования и ограничения.
- Компоненты из библиотек (например, сам `react-datepicker`, `@tiptap/react`, иконки Phosphor/Lucide) не считать самописными. Описывать **наши обёртки** над ними: `CalendarInput`, редактор постов, `SectionArt` и т. п.

Этот документ фиксирует состояние файлов, просмотренных при составлении. Перед рефакторингом источником истины остаётся текущий код `main`; если документ и код расходятся, проверить код и обновить документацию.

## 9. Рисованные иллюстрации и языковой слой

**Рисованные SVG**: `src/components/ts/SectionArt.tsx` — единая оболочка `SectionArt` и переключаемые сюжеты `Motif`. `src/scss/SectionArt.scss` определяет палитру, слои, миниатюры и анимации. `src/pages/Info/RoadmapArt.tsx` специально рендерит `<SectionArt theme="roadmap" mini/>` — не содержит собственной отдельной графической системы. Иллюстрацию для кнопки Info надо добавлять через `theme`/`section` и стандартный `.sectionArt--mini`, а не создавать второй SVG-фон или grid-правила.

**Язык**: `useTranslation("namespace")` из `react-i18next`; возможные namespaces `common`, `sign`, `info`, `settings`, `acc`. Значение меняется в `src/pages/Settings/Language.tsx`, сохраняется в `settings_lang` и используется через `SettingsContext`. `RoadmapText` — исключение для массива данных релизов; остальные JSX-строки не писать как `en ? "..." : "..."`.

**Info**: кнопки страниц формируются в `src/pages/Info/Info.tsx`, а содержимое — в `tabs`. Для новой страницы потребуется элемент `sections`, ключ в `tabs` и оба JSON `info.json`; маршрут `/info/:tab?` уже предусмотрен. В версии `dev 0.6.2` ссылка на `/info/roadmap`. В FAQ для контактов и roadmap использовать настоящие внутренние `Link`.

Положение `AccInfo` и `GroupInfo` задают экранные контейнеры `Acc.tsx` и `Group.tsx`. Они обрабатывают движение, отпускание и отмену жеста. Общее правило завершения свайпа и особенности клика описаны в [SLIDERS.md](SLIDERS.md).

**Права и даты**: `DoneContext` отвечает за состояние возможности выполнить день; реальная авторизация — в backend `getHabitAccess`. Для активности беседы `completion_start_date` определяется из `chat_members.joined_at`. Поэтому новая кнопка выполнения не должна обходить общую проверку.

Подробнее: [SVG_ART.md](SVG_ART.md), [I18N.md](I18N.md), [ARCHITECTURE.md](ARCHITECTURE.md), [COLLABORATION_AND_PERMISSIONS.md](COLLABORATION_AND_PERMISSIONS.md).

## Контекстные меню и фоновые модалки — конкретные стандарты

`useLongPressContextMenu` — общий обработчик обычных `data-context-menu` с `pointerdown/pointermove/pointerup`; удержание 350 мс открывает меню, отпускание на исходном элементе оставляет его, скольжение подсвечивает `ContextMenuButt.touchHover`. Хедеры используют отдельный `useHeaderMenuGestures` и связаны **только внутри хедера**. Не создавать изолированные реализации для `.settingButt`, `.contactsUser`, карточек и прочего.

`WallpaperStudio` (`/wallpapers`) — основная страница выбора обоев; `BackgroundLibrary` — действующая модалка стандартных и пользовательских фонов (**до 10** загруженных в галерее); `BgHandler` — кадрирование 4 пропорций, масштаб и WebP перед загрузкой. Жесты: [SLIDERS.md](SLIDERS.md). `Blackout` не закрывает модалку во время внутренней прокрутки, пока список не был наверху в начале жеста. Внешняя поверхность модалки — `var(--mc)` с blur.

## Библиотека фонов и новые загрузочные состояния

`BackgroundLibrary` использует штатный `Selector` для двух вкладок «Стандартные / Мои фоны». Миниатюры `BackgroundLibrary` оформлены как `/wallpapers`: 5 колонок, на ПК 16:9, на телефоне 9:16, без видимых подписей и значков возможностей; используется общий `Background`, названия через `title`/`aria-label`. Кнопка добавления — SVG `ImagePlus` в отдельной плитке; галочка обозначает применённый фон, `ArrowsOutIcon` открывает полноэкранный просмотр. Модалка доступна по `SettingsSectionMenu` → контекстное меню «Интерфейс» → «Задний фон». Максимум 10 пользовательских фонов.

`BackgroundEffectsSettings` находится в обычной `settingInnerDiv` раздела «Интерфейс» и использует штатный `SeekBar` (`barLine`), `Toggler` и переключатели фильтра.

В `BackgroundLibrary` до появления `settingsLoaded` рисуется skeleton-сетка, а для `img` до `onLoad` — `skeletonBlock`; в `QuickActionPicker` при загрузке контактов/активностей — строки `.skeletonCircle` + `.skeletonLine`, без преждевременного empty state. Анимация открытия не должна конкурировать со скроллом/жестом закрытия `Blackout`, на системном reduced-motion отключается.

Порядок разделов активности на iPhone меняется `pointerdown/move/up` за `ListIcon`, а не HTML `draggable`; активная строка и соседние плавно сдвигаются. Все изменённые функции сохраняют порядок в настройках.

## Selector внутри Blackout — запрет сквозных касаний

`src/components/ts/Selector.tsx` — **единственный** компонент переключения сегментов, включая `BackgroundLibrary`. Выбор работает на `pointerdown → pointermove → pointerup` с `setPointerCapture`, без задержки в 350 мс. Позиция индикатора может следовать пальцу, но значение отправляется только на `pointerup`. `pointercancel` откатывает индикатор, Enter/Space выбирает пункт с клавиатуры.

Селектор **не должен проверять `dontHandleOther` перед обработкой нажатия**: этот флаг может быть выставлен открытым SideMenu, из-за чего происходила потеря касаний. Сразу и всегда вызывать `stopPropagation` для touch/pointer событий, для `touchmove` — также `preventDefault` при `cancelable`. `touch-action: none` остаётся на `.selector`. При старте и завершении владения жестом `setDontHandle(true/false)`. Скролл `Blackout` и свайпы `MobileLayout` не должны получать этот жест. Не добавлять вторые `onTouchEnd` на каждый `.selectorElement`, иначе возникают двойные срабатывания.

## Переключение Selector в динамической модалке (iOS)

- Штатный `Selector` получает `pointerdown/move/up` сам и захватывает указатель; **`pointerup` не должен мгновенно заменять DOM-содержимое под указателем**. Иначе Safari может прислать поздний `click` уже в первую миниатюру вновь показанной вкладки.
- После `pointerup` переключение откладывается до завершения нативного click; селектор гасит `click` на себе и коротко блокирует отложенный доверенный click **только рядом с завершённым касанием**, чтобы тот не попал в новую плитку.
- `Blackout` не захватывает жест закрытия, начавшийся с `.selector`, кнопки, поля или `[role=button]`. Он закрывает окно по нажатию только на пустой overlay (`target === currentTarget`).
- `BackgroundLibrary` должна использовать неизменный штатный `Selector`; нельзя делать ещё один tab bar из кнопок с независимыми событиями.

## Стандартные фоны — палитра и паттерны

`BackgroundScene.tsx` — единственный рендерер стоковых сцен `art`, `aurora`, `nebula`, `sunset`. Все краски вычисляются из `--accent`, `--grad`, `--bgc`. Фиксированный seed создаёт псевдослучайные органические паттерны, которые совпадают между миниатюрой и реальным фоном. Не рисовать регулярные белые звёздные штрихи или случайные значения во время React render. Для `art` использовать существующие `SectionArt`.

Пункты «Приватность» в штатном `ContextMenuButt` ведут к существующим `data-setting-id` в `PrivacyTab`. В модалке пересылки `Redirecting` **нет** фильтра непрочитанных. Фильтры «Все / Личные / Беседы» используют штатный Selector и три полноширинные панели ContactsList с общим useModalSlider, не изменяя SMnav.

## Команды и меню композиций

Для подсказок использовать `EntitySuggestionList`, для встроенной формы создания — `QuickCommandComposer`. Карточки оформления открывают штатное меню `composition`. Подробнее — [команды](CHAT_COMMANDS.md) и [композиции](COMPOSITIONS.md).

Для размещения popup `SelectList` после расчёта высоты используется явный `top` в пикселях относительно якоря и `bottom:auto`, чтобы WebKit не переопределял направление через локальный миксин. При повторном измерении сохраняются blur, доступная высота и прокрутка.

**Правило Checkbox:** текстовая подпись, относящаяся к одному чекбоксу, тоже переключает его по нажатию/клавиатуре; использовать семантическую кнопку/связанный label с тем же обработчиком. Не допускать двойного переключения при всплытии события от самого Checkbox. Disabled применяется к обоим элементам. Пример: `AddGoal` (автозавершение) и `GoalDetails` (отметки этапов).

### Действия профиля

`AccInfo` открывает штатный `ContextMenu` по кнопке с тремя точками (`profileActions`) и ПКМ/удержанию всей карточки Info (`profileCardActions`, тот же ProfileActionsMenu); на телефоне кнопка в общем Header, на ПК в карточке; ПКМ/удержание заголовка профиля открывает те же действия, а после сворачивания Info в заголовке появляется аватар. В `AccInfo` и `ChatWithInfo` статус присутствия расположен под ником. На ПК имя, ник и статус образуют единый блок, центрированный по вертикали относительно аватара и выровненный слева; на телефоне строки центрированы по горизонтали; действия редактирования, сообщения, переименования, отправки профиля и блокировки находятся в меню. При редактировании/переименовании кнопка сохранения остаётся в `settingInnerButt` с `CheckIcon`. Личное имя контакта хранится в облачной таблице `contact_aliases` по ID владельца и контакта через авторизованные GET/PUT. `useContactAlias` использует общий кеш в памяти, загрузку при входе/открытии и обновление при возвращении фокуса; сохранение подтверждается сервером. Старые записи localStorage импортируются только при отсутствии облачной записи, в том числе записи сброса; после подтверждения локальная копия удаляется. Очистка имени возвращает исходное имя на всех устройствах после синхронизации; публичный профиль другого пользователя не изменяется.

`ChatWithInfo`: в Избранном вместо профиля вертикальная шапка: контурный BookmarkSimpleIcon, название по центру, подпись «Личное хранилище» и три карточки с количеством медиа, ссылок (включая отправленные объекты) и файлов. Точные счётчики по всей видимой истории запрашиваются при открытии модалки через `/chat/library/:id?summary=1`; при загрузке отображается тире, при ошибке доступен повтор. Пустые категории скрываются в селекторе, но карточки счётчиков показывают ноль. Шапка и счётчики сворачиваются вместе при вертикальном свайпе. Поиск, выбор и закрепы перенесены из модалки в общую верхнюю панель чата. Библиотека содержит только непустые вкладки, объединяет фото/видео, отправленные объекты и внутренние URL AT (профиль, активность, план, пост, беседа) отображаются карточками в ссылках на всю ширину, пост ограничен двумя строками; связанные с беседой — в Активе. Внутренние URL в тексте сообщений также отображаются карточками, недоступный объект сохраняет исходную ссылку. Внешние URL не преобразуются. Сервер проверяет ACL связанных объектов.

`EntitySuggestionList` поддерживает опциональный `control` для штатного числового SeekBar в аргументе команды. Интерактивный контрол не вкладывается в кнопку результата; портал, ref для внешних нажатий и оформление подсказок общие.

В результатах команд `ShareSuggestionVisual` отображает круглый аватар или SVG тега/типа, с fallback при ошибке загрузки. Для самих slash-команд отступ слева и gap равны 8px; настройки и прочие списки сохраняют собственные размеры.

`EntitySuggestionList` принимает `topAnchorRef` отдельно от `anchorRef`: первый ограничивает вертикальную позицию по верхней границе расширенного поля ввода, второй сохраняет полную ширину ряда. Высота портала не превышает свободную область viewport, при анимации композера позиция обновляется до завершения перехода.

`CommandHelp` переиспользует `ConfirmActionLayout` (опциональный className), `Blackout` и `useModalSlider`. Данные команд и callback применения передаются из TA через `blackout.commandHelp`; модалка не исполняет команду и не отправляет сообщения самостоятельно.

**Видео:** `videoPlayback.ts` управляет одним проигрываемым HTMLVideoElement на документ через capture `play`, пауза при открытии Blackout, выборе файла, смене маршрута и уходе в фон. `MessageVideoPreview` и `PostVideoPreview` используют `playsInline` и media fragment `#t=0.001` при разрешённом preload, чтобы получить первый кадр без автозапуска. Чат хранит реальное соотношение сторон видео, статус сообщения с видео в отдельной строке. Не добавлять autoplay или принудительный fullscreen. Safari может не загрузить кадр до взаимодействия при отключённой автозагрузке или недоступном кодеке.

Одиночное видео в чате ограничено по высоте 38dvh на телефоне, min(45dvh, 400px) на ПК; ширина не более min(70vw, 400px) на телефоне и min(32vw, 400px) на ПК. Размер вычисляется с учётом пропорций видео, без растягивания.

`VideoControls` — общие кнопки ПК для видео в чате и ImgPrev: play/pause, ±10 секунд, SeekBar времени и громкости, mute, цикл скорости 0.5–2×, fullscreen контейнера с видео. Состояние синхронизируется по событиям HTMLVideoElement. На мобильном остаются нативные inline controls. Для видео в медиатеке нельзя передавать приватный URL в навигацию React Router; открывать ImgPrev с `BlackoutImage.type`.

`VoiceRecorder` (ChatTa) — первый этап записи аудио: явный доступ к микрофону, выбор MIME по MediaRecorder, stop/pause/resume/cancel, очистка tracks и таймеров при unmount, сохранение через `onFile` в штатный MediaDraft. При уходе в фон запись завершается в предпросмотр без отправки; уход из чата отменяет запись. MediaDraft и MessageFiles используют общий `AudioPlayer` с одним `<audio>`. Это аудиовложение, не отдельный серверный тип voice. Общий guard `pauseVideos` сохраняет имя для совместимости и останавливает все HTMLMediaElement (audio/video).

`VoiceRecorder` поддерживает touch/pen удержание 350ms и pointer capture, свайп влево отменяет, вверх фиксирует, отпускание активной записи вызывает `onFile(file, true)`, остановка ПК/зафиксированной записи — `onFile(file, false)`. ChatTextArea использует тот же оптимистичный handleSend с необязательным файлом записи; при занятой отправке файл остаётся в черновике. `voiceGesture` хранит общие пороги. Жест освобождает флаги SideMenu при отпускании/отмене/уходе.

`AudioPlayer` (`src/components/ts/AudioPlayer.tsx`) — play/pause, текущая позиция, длительность, скорость 1/1.5/2×, штатный `SeekBar`, стрелки клавиатуры ±5 секунд, ошибка/повтор. Волна вычисляется `audioWaveform.ts` из реального PCM, не подставляет синтетические значения. Анализ запускается после play, только локальный blob или same-origin, с ограничением 8 MiB/10 минут, abort при unmount, при отказе обычный SeekBar; metadata/none preload сохраняется. Повторное открытие использует ограниченный кэш 32 результатов без хранения байтов. Кнопки/перемотка не вызывают double-tap сообщения; в choosing клики передаются родителю. Не добавлять отдельный HTMLAudioElement для мини-плеера.


VoiceMetadata: WeakMap<File, VoiceMetadata> сохраняет данные записи при retry, `voiceUploadMetadata` индексирует оригинальные файлы до materializeDroppedFiles; отдельный тип `voice` возвращается сервером. Живая амплитуда — MediaStreamSource→Analyser без подключения к выходу; AudioContext закрывается при stop/cancel/unmount. `AudioPlayer` берёт сохранённую волну и длительность до загрузки, fallback прежний. `audio.played` проверяет реально воспроизведённый диапазон; после min(1s, половина короткой записи) вызывается защищённый API прослушивания. Получатель видит точку непрослушанного; отдельно от read_by. Сервер не считает оценку длительности доказанной.


Voice playback preferences: SettingsContext хранит локальные per-account скорость, паузу offscreen (false для продолжения голоса), preload (true с учётом экономии трафика). AudioPlayer повторяет неуспешный receipt при последующем timeupdate с интервалом 5 секунд; sender receipt означает хотя бы одного получателя, не всех. Медиатека имеет отдельный voice filter; audio player в неактивном слайде размонтирован. Автовозобновление после модалок относится к общему media coordinator и ещё не реализовано.


Опциональный voiceAutoNext использует только последующие непрослушанные voice-плееры в текущем `.chat` после ended, не открывает другую беседу. При необходимости скроллит к следующему; автоматическое play может быть отклонено WebKit. Поиск/выбор и ручная пауза не должны запускать очередь. В медиатеке onListened обновляет тот же серверный receipt, не запускает очередь.


AudioPlayer: скорость между play и волной; не рисует receipt внутри плеера. Message размещает статус прослушивания около messTime, скрывает для Избранного и pending. Только отдельное голосовое без текста плавно расширяет пузырь при playing; смешанные вложения сохраняют геометрию. MediaDraft.voiceDraft занимает ширину chatWriteBar без изменения других вложений.


VoiceRecorder: независимый горизонтальный порог отмены, вычисленный при pointerdown; отображение drag через requestAnimationFrame, обе координаты одновременно, красный слой пропорционален прогрессу. Порог отмены проверяется на pointerup, lock остаётся моментальным. Панель запроса отображается только после fade-out старой TA.


VoiceRecorder измеряет maxTravel по геометрии кнопки/ряда отдельно от cancelDistance. Haptic вызывается один раз при записи/lock/входе в cancel zone; гистерезис 12px. VoiceDraft использует симметричный inset и отдельный flex для крестика, без влияния на обычные вложения.


TA чата: `ChatTextArea` передаёт `fitCssMinHeight`. Внешний текстовый ряд строго 5dvh (включая две рамки по 1px у chatWriteBar); textarea и chatCommandEditor имеют CSS-минимум `calc(5dvh - 2px)`, вертикальное центрирование без дополнительного минимального padding. Рост только со второй визуальной строки; вложения и ответ не учитываются в высоте текстового ряда. VoiceRecorder: liveWave содержит только фактические RMS-отсчёты с устойчивыми id, максимум 24; каждые 100ms новый отсчёт входит справа, остальные плавно сдвигаются влево. Нет предварительного заполнения, тишина отображается минимальной высотой только после измерения. Пауза сохраняет волну, новая запись очищает её.
