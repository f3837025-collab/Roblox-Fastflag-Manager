<p align="center">
  <img src="logo.svg" alt="Legion Manager — Windows FastFlag workspace" width="960">
</p>

# Legion Manager

**Твои настройки. Твоё рабочее пространство.**

Менеджер конфигураций FastFlags для Windows с пресетами, справочником названий и тремя темами Legion.

![Version](https://img.shields.io/badge/version-v4.3.2-79e8cc)
![Platform](https://img.shields.io/badge/Windows-10%20%2F%2011-b1a5ff)
[![UI checks](https://github.com/f3837025-collab/Roblox-Fastflag-Manager/actions/workflows/ui-checks.yml/badge.svg)](https://github.com/f3837025-collab/Roblox-Fastflag-Manager/actions/workflows/ui-checks.yml)
[![License](https://img.shields.io/badge/License-Noncommercial-adb9d4)](LICENSE)

**[Установка](#installation) · [Интерфейс](#workspace) · [Темы](#themes) · [Разработка](#development) · [Помощь](#support)**

> [!IMPORTANT]
> **Статус Legion edition: изменения исходников.** Этот PR сам по себе не выпускает установщик.
> Для Windows-сборки всё ещё нужен отсутствующий в checkout `main.pyw`.
> Подробности — в разделах [«Установка»](#installation) и [«Разработка»](#development).

---

<a id="workspace"></a>
## 01 / Рабочее пространство

Меньше визуального шума, больше внимания к конфигурации: спокойные панели,
локальные шрифты и согласованные цветовые акценты.

| Раздел | Что внутри |
| :--- | :--- |
| **Editor** | Поиск известных названий и управление своей конфигурацией |
| **Presets** | Организация, импорт и экспорт наборов настроек |
| **Catalog** | Отдельный справочник названий: поиск, фильтры, копирование |
| **Settings** | Темы, история и настройки приложения |

### Справочник, который не меняет настройки

**589 названий** · **267 повторов удалено** · **Ctrl+K — открыть каталог**

Из предоставленного `доп.txt` сохранены все уникальные названия. Есть поиск без
учёта регистра, фильтры Boolean / Integer, страницы по 40 записей и копирование
названия в один клик.

> [!NOTE]
> Каталог **справочный и непроверенный**. Типы определены по префиксам;
> значения и адреса не добавлены. Эти записи не попадают автоматически
> в рабочую конфигурацию и не включают флаги.

У **350 названий** нет совпадения во встроенном каталоге после удаления префикса
типа. Это сравнение со снимком `version-a6be0dc9d0dd480e`, **не проверка поддержки
текущим Roblox**.

[Данные, ограничения и устройство каталога →](docs/reference-catalog.md)

<a id="themes"></a>
## 02 / Три настроения Legion

<p align="center">
  <img src="docs/assets/themes.svg" alt="Схематические превью палитр Midnight, Ember и Frost" width="1080">
</p>

<sub>Схематические превью палитр, не скриншоты запущенного Windows-приложения.</sub>

| **Midnight** | **Ember** | **Frost** |
| :--- | :--- | :--- |
| Глубокий индиго и мята | Тёплый графит и медь | Холодные светлые поверхности и кобальт |
| По умолчанию для новых настроек | Приглушённые контуры | Светлая рабочая среда |

**Как выбрать:** `Settings → Application → UI Theme` — через список или карточку палитры.

- Классические темы и ранее сохранённый выбор остаются доступны.
- У тем Legion собственные палитры; отдельный **Light Mode** для них скрыт.
- Предусмотрены видимый клавиатурный фокус и сокращение анимаций при системном `prefers-reduced-motion`.
- Если сохранённые данные оформления повреждены, приложение использует безопасные значения по умолчанию.

<a id="installation"></a>
## 03 / Установка и обновление

1. Откройте **[Releases этого репозитория](https://github.com/f3837025-collab/Roblox-Fastflag-Manager/releases)**.
2. Если сборка Legion опубликована, скачайте **`LegionManager_Installer.exe`**.
3. Установите и запустите **Legion Manager** из меню «Пуск».

Если такого файла нет, готовая сборка Legion ещё не опубликована. Старые релизы
могут содержать прежнее название и оформление. **Новый установщик этим PR не создаётся.**

<details>
<summary><b>Обновляюсь со старой версии — что будет с данными?</b></summary>

Папка **`%USERPROFILE%\.FFlagManager`** сохранена намеренно. В ней находятся
настройки, пресеты и история предыдущих версий. Перед обновлением сделайте её
резервную копию; не удаляйте эту папку ради переименования приложения.

Внутренние ключи хранилища и идентификатор единственного экземпляра также
сохранены для совместимости. Если установщик сообщает, что приложение занято,
закройте и Legion Manager, и старую версию, включая экземпляры в трее.

Проверка обновлений использует **этот форк**, а не исходный проект. Пока здесь нет
подходящих релизов, она может сообщать об отсутствии релиза или ошибке проверки.
Установка старого релиза исходного проекта не обновляет приложение до Legion edition.

</details>

<a id="development"></a>
## 04 / Разработчикам

**Целевая платформа:** Windows 10/11 · Python 3.10+ · Microsoft Edge WebView2.

```powershell
git clone https://github.com/f3837025-collab/Roblox-Fastflag-Manager.git
cd Roblox-Fastflag-Manager
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

> [!WARNING]
> **`main.pyw` не включён в репозиторий.** Существующий release workflow
> восстанавливает его из `MAIN_PYW_B64`. Установка зависимостей не устраняет
> это ограничение: для полного запуска и сборки нужен совместимый entry point
> от сопровождающего. Не публикуйте секреты в issues или переписке.

<details>
<summary><b>Запуск и упаковка, когда entry point доступен</b></summary>

```powershell
python main.pyw
# Отладочная упаковка, не замена релизному pipeline:
python build_exe.py
```

| Артефакт | Расположение |
| :--- | :--- |
| Приложение | `dist/LegionManager/LegionManager.exe` |
| Установщик Inno Setup | `LegionManager_Installer.exe` |
| Windows-иконка | `legion_logo.ico` |

Иконку можно воспроизвести командой `python scripts/generate_legion_icon.py`.
Релизный workflow собирает **коммит тега**, а не текущее состояние `main`.

</details>

### Проверки без Windows GUI

Данные, оформление, документация и согласованность имён артефактов:

```powershell
python -m unittest tests.test_reference_catalog tests.test_legion_branding tests.test_readme -v
```

DOM-проверки требуют Node.js 22.22.2+ (ветка 22) и jsdom; зависимости устанавливаются только
в игнорируемую папку локальных инструментов:

```powershell
npm install --prefix .cache/catalog-check --no-save --package-lock=false jsdom@31.3.0
$env:NODE_PATH = "$PWD/.cache/catalog-check/node_modules"
node --test tests/catalog_ui.test.cjs tests/legion_themes.test.cjs
```

Эти проверки запускаются в workflow **Legion UI checks** на push и pull request.
Они не заменяют проверку нативного окна, установщика и полного набора тестов в Windows.

<details>
<summary><b>Полный набор Python-тестов — в подходящем Windows-окружении</b></summary>

```powershell
python -m pip install pytest
python -m pytest -q
```

Часть тестов использует Windows API. Ошибки `ctypes.WinDLL` / `ctypes.windll`
в Linux означают несовместимость окружения с этими тестами, а не успешный
или неуспешный запуск приложения в Windows.

</details>

<a id="support"></a>
## 05 / Помощь и ограничения

| Вопрос | Куда смотреть |
| :--- | :--- |
| Ошибка или предложение | [Issues этого форка](https://github.com/f3837025-collab/Roblox-Fastflag-Manager/issues) |
| Приватный отчёт о безопасности | [SECURITY.md](SECURITY.md) |
| Каталог и проверки интерфейса | [Документация](docs/reference-catalog.md) |
| История исходного проекта | [CHANGELOG.md](CHANGELOG.md) |

Для отчёта об ошибке укажите версию приложения, версию Windows, шаги
воспроизведения и обезличенный фрагмент журнала. Не публикуйте токены,
пароли, session cookies и личные данные.

Legion Manager не связан с Roblox Corporation. Наличие названия в каталоге
не подтверждает поддержку флага или его эффект. Изменение настроек может
приводить к нестабильной работе. Гарантий производительности, безопасности
аккаунта или «незаметности» нет; соблюдайте правила платформы.

---

## Лицензия и авторство

**Legion Manager** — переименованная и изменённая редакция
[Roblox-Fastflag-Manager](https://github.com/4anti/Roblox-Fastflag-Manager).
Исходный проект: **4anti / 4nti**. Оригинальные уведомления об авторских правах
и лицензии сохранены.

**PolyForm Noncommercial 1.0.0** — некоммерческое использование в рамках
условий [LICENSE](LICENSE). Это не разрешение на коммерческое распространение.
