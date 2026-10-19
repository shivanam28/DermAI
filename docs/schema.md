# DermAI database schema (W2.2)

Status: **designed and created as SQLAlchemy models** (`backend/app/models.py`); `roles`, `users`, `cases` and `case_images` are used by the API; `model_versions`, `predictions` and `audit_logs` are created but not used yet; `image_processing` (below) is designed only. SQLite is used for development, and the types are chosen to also work on PostgreSQL (the SRS database).

## ER diagram

Render it by pasting the block into https://mermaid.live (or any Markdown viewer with Mermaid support).

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    USERS ||--o{ CASES : "owns"
    USERS ||--o{ AUDIT_LOGS : "performs"
    CASES ||--|{ CASE_IMAGES : "contains"
    CASE_IMAGES ||--o{ PREDICTIONS : "analysed as"
    MODEL_VERSIONS ||--o{ PREDICTIONS : "produces"

    ROLES {
        int id PK
        string name UK
    }
    USERS {
        string id PK
        string email UK
        string password_hash
        int role_id FK
        bool is_active
        datetime created_at
        datetime updated_at
        datetime last_login_at
    }
    CASES {
        string id PK
        string owner_id FK
        string status
        string failure_code
        datetime created_at
        datetime updated_at
    }
    CASE_IMAGES {
        string id PK
        string case_id FK
        string storage_key UK
        string original_filename
        string content_type
        int size_bytes
        int width
        int height
        string sha256
        datetime created_at
    }
    MODEL_VERSIONS {
        string id PK
        string name
        string version
        string framework
        string training_dataset
        string artifact_uri
        bool is_active
        datetime created_at
    }
    PREDICTIONS {
        string id PK
        string image_id FK
        string model_version_id FK
        string predicted_class
        float confidence
        json top_n
        string quality_label
        string risk_category
        datetime created_at
    }
    AUDIT_LOGS {
        int id PK
        string user_id FK
        string action
        string entity_type
        string entity_id
        json detail
        datetime created_at
    }
```

## Tables, keys and rules

| Table | Purpose | Key rules |
|---|---|---|
| `roles` | The five SRS roles: `patient`, `clinician`, `researcher`, `ml_engineer`, `admin` | `name` unique; seeded at startup; no extra roles invented |
| `users` | Accounts | `email` unique; only a password **hash**; FK `role_id`; `is_active` allows disabling without deleting |
| `cases` | One analysis case | UUID `id`; FK `owner_id` (**required**: every case has an owner); `status` limited by a CHECK to `created`, `uploaded`, `processing`, `completed`, `failed` (`completed` is reserved for a finished analysis, which does not exist yet); `failure_code` explains a failure |
| `case_images` | Image metadata | FK `case_id` (cascade delete); `storage_key` unique (file path/key in storage, **not the bytes**); `original_filename` optional, sanitised, display only; `sha256` for integrity and duplicate detection |
| `model_versions` | Which model made a prediction | unique (`name`, `version`); `training_dataset` records dataset and split version; `is_active` marks the one in use |
| `predictions` | One model output for one image | FK `image_id`, FK `model_version_id`; **re-analysis adds a new row**, so history is kept; `confidence` is the raw model score (not a calibrated probability); `risk_category` stays NULL unless a validated rule exists |
| `audit_logs` | Who did what | optional FK `user_id`; `action`, entity type/id, small `detail` JSON; never image content or personal data |

Relationships: role 1-N users; user 1-N cases; case 1-N images; image 1-N predictions; model version 1-N predictions; user 1-N audit entries. Every table has `created_at`; changing tables also have `updated_at`.

## Design rationale
1. **Image file and image record are separate.** Databases are poor at holding large files. The file goes to object storage (a local folder now, MinIO/S3 later); the database stores its key, size, dimensions and hash.
2. **Case, image and prediction are separate rows.** A case can have several images, and one image can be analysed again by a newer model. Keeping each result as its own row gives the follow-up and comparison features the SRS asks for (prediction history, model version tracking).
3. **`predictions` has no `case_id`.** The case is reachable through the image, so a second copy could disagree with the first.
4. **Status is a short fixed list** enforced in the database, so a typo cannot create a fifth status.
5. **UUID identifiers** avoid guessable sequential case IDs in URLs.

## Data minimization
- **Not stored:** real names, dates of birth, addresses, phone numbers, IP addresses, image EXIF.
- **Stored with care:** the original file name, because the mentor's workflow asks to trace images. It can contain a personal name, so it is reduced to a base name (no folders, no control characters, at most 120 characters), is optional, is shown to the owner only and is never used to build a file path.
- **Stored about a person:** email and password hash only, plus the role.
- **Deferred on purpose:** the SRS lists age, gender, history, allergies and clinical notes. They are not in this schema; if a later requirement needs any, prefer coarse values (an age band rather than a date of birth) and a documented reason. PAD-UFES-20 patient data is **not** loaded into this database; the dataset is for model development only.

## Designed only: preprocessing records (`image_processing`)
Not created yet. One row per preprocessing run of one image: `id`, FK `image_id`, `preprocessing_version`, `parameters` (JSON: every setting used), original and processed width/height, `quality` (JSON measurements), `quality_status` (`pass`/`warning`/`reject`) with reasons, `status` (`succeeded`/`failed`) with `error_code`, `processed_storage_key` (the processed PNG), `created_at`. A failed run is recorded as failed and never changes a case to "completed". The original image is never modified.

## Assumptions and limitations
- Single-image cases are the only flow implemented, but the schema allows several images per case.
- No migration tool yet (tables are created at startup); schema changes during development mean recreating the dev database.
- Access control is enforced for ownership only: a user can reach only their own cases (other users get 404). Clinician, researcher and admin roles exist as data but have **no extra permissions yet**, and sharing a case with a clinician is not modelled.
- Self-registration always creates the `patient` role; other roles would be assigned by an administrator (no admin interface yet).

## Reproduce / verify
1. Start the backend once (see `backend/README.md`); it creates `backend/dermai_dev.db`.
2. In Python: `import sqlite3; c = sqlite3.connect("dermai_dev.db"); print(c.execute("select name from sqlite_master where type='table'").fetchall())` should list the seven tables.
3. `select name from roles` should return the five role names.
4. After the app restarts with an older `dermai_dev.db` from the first backend version, delete that file (and the `storage/` folder): the `cases` table changed and there are no migrations yet.
