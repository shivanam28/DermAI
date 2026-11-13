# Image-quality module (Milestone 3)

**What it does:** judges whether a *photo* is technically suitable for analysis (readable, large enough, in focus, reasonably exposed) and tells the user to continue or to retake it.
**What it does not do:** look at the skin, locate a lesion, or predict any disease. Its output must never be presented as medical advice.

## Status: implemented, verified, and not yet verified

| Part | Status |
|---|---|
| `backend/app/image_quality.py`: validation, measurements, configurable rules, four statuses, actionable messages | Implemented. **25 tests passed** (no web framework needed) |
| Refactor of `preprocessing.measure_quality` (shared measurement code, no duplicate logic) | Implemented. Existing preprocessing and validation tests still pass |
| `POST /api/v1/images/quality-check` (pre-upload check) and quality enforcement at upload; schema upgrade; stored quality result | Implemented in code. `tests/test_quality_api.py` is written but **was not run by its author** (the web framework was not available): run `python -m pytest` |
| Calibration and validation against independently labelled real photos | **Not performed (kept out of scope for now).** The thresholds are provisional, `thresholds_calibrated` is `false` in every result, and the accuracy of the decisions on real photos is unmeasured |
| Frontend display of the quality report | Designed only (see "Frontend") |

## The four statuses
| Status | Meaning | `analysis_allowed` | `recapture_recommended` |
|---|---|---|---|
| `good_quality` | no issue found | true | false |
| `acceptable_quality` | only minor issues | true | false (tips are given) |
| `poor_quality` | at least one serious issue | false | true |
| `invalid` | the file cannot be used | false | true |

## Measurements
Computed after applying the EXIF orientation. Sharpness, brightness, contrast and exposure fractions come from a grey-scale copy resized to at most 512 px on the long side, so a 0.1 and a 12 megapixel photo are comparable (the variance of the Laplacian otherwise grows with resolution).

| Name | Definition |
|---|---|
| `width`, `height`, `megapixels` | size in pixels after orientation |
| `blur_laplacian_variance` | variance of the Laplacian of the grey image (low = smooth or out of focus) |
| `brightness_mean` | mean grey level, 0 to 255 |
| `contrast_std` | standard deviation of the grey level |
| `dark_fraction`, `bright_fraction` | share of pixels below 10 or above 245 |
| `file_size_bytes`, `content_type`, `orientation_applied` | file facts |

## Decision rules (all thresholds configurable, all PROVISIONAL)
| Issue code | Severity | Fires when | Default |
|---|---|---|---|
| `low_resolution` | serious | shorter side < `min_side_px` | 224 px (same as the upload limit) |
| `possible_blur` | serious | blur score < `blur_poor_below` | 20 |
| `slightly_soft` | minor | blur score < `blur_warn_below` (and not poor) | 40 |
| `possible_underexposure` | serious | mean brightness < `underexposed_below` | 40 |
| `possible_overexposure` | serious | mean brightness > `overexposed_above` | 215 |
| `large_dark_region` | minor | dark fraction > `large_dark_fraction` | 0.50 |
| `large_bright_region` | minor | bright fraction > `large_bright_fraction` | 0.50 |
| `low_contrast` | minor | contrast < `low_contrast_below` | 15 |

Status = `poor_quality` if any serious issue, else `acceptable_quality` if any minor issue, else `good_quality`. Comparisons are strict (a value exactly at the threshold is not flagged). **Every detected issue is returned**, not only the first.
The defaults for brightness follow the illustrative values of the class notes; the blur values are deliberately low (they should flag only the extreme tail) because the class-notes value of 50 would sit close to the median blur score of PAD-UFES-20 images in the team's EDA. None of them has been validated on labelled real photos (see "Validation done, and what is not done").

**Change a threshold:** environment variable `DERMAI_QUALITY_<FIELD>` before starting the backend, for example `DERMAI_QUALITY_BLUR_POOR_BELOW=25`. Invalid values stop the server with a clear message. File limits (`MAX_UPLOAD_MB`, `MIN_IMAGE_SIDE_PX`, `MAX_IMAGE_MEGAPIXELS`) come from the upload settings, so there is one source of truth.

## Result structure (real output for a very dark image; `file_size_bytes` shortened)
```json
{
  "status": "poor_quality",
  "valid": true,
  "analysis_allowed": false,
  "recapture_recommended": true,
  "issues": [
    {
      "code": "possible_underexposure",
      "severity": "serious",
      "message": "The image is very dark (average brightness 20 of 255, below 40).",
      "value": 20.07,
      "threshold": 40.0
    },
    {
      "code": "low_contrast",
      "severity": "minor",
      "message": "The image has little contrast (spread 7.9, below 15.0).",
      "value": 7.91,
      "threshold": 15.0
    }
  ],
  "measurements": {
    "width": 300,
    "height": 300,
    "megapixels": 0.09,
    "file_size_bytes": "<bytes>",
    "content_type": "image/png",
    "orientation_applied": false,
    "blur_laplacian_variance": 1253.235,
    "brightness_mean": 20.07,
    "contrast_std": 7.91,
    "dark_fraction": 0.1136,
    "bright_fraction": 0.0
  },
  "message": "The image quality is too low for analysis. The image is very dark (average brightness 20 of 255, below 40). The image has little contrast (spread 7.9, below 15.0). Please retake the photo or upload a different image.",
  "advice": [
    "Use even daylight or a bright room, and avoid casting a shadow on the skin.",
    "Even, brighter light usually helps."
  ],
  "rules": {
    "version": "iq-0.1.0",
    "thresholds_calibrated": false,
    "thresholds": {
      "min_side_px": 224,
      "blur_poor_below": 20.0,
      "blur_warn_below": 40.0,
      "underexposed_below": 40.0,
      "overexposed_above": 215.0,
      "large_dark_fraction": 0.5,
      "large_bright_fraction": 0.5,
      "low_contrast_below": 15.0
    }
  },
  "limitations": [
    "These measurements are proxies: they do not prove that a lesion is visible, centred or in focus.",
    "Lesion visibility and background interference are not assessed automatically; the user must confirm them.",
    "This check only judges the photo. It does not look at the lesion and never predicts a disease.",
    "The decision thresholds are provisional and have not yet been calibrated on labelled images."
  ]
}
```
(`rules.thresholds` continues with the remaining thresholds; `limitations` lists the caveats below.)

## API contract
**`POST /api/v1/images/quality-check`** (login required, `multipart/form-data`, field `file`). Nothing is stored. Always **200** with the structure above; an unusable file is reported as `status: "invalid"` (with an issue code such as `empty_file`, `invalid_image`, `corrupted_image`, `unsupported_image_format`, `file_too_large`), not as an HTTP error. Missing `file` field: 422 `request_invalid`; no login: 401.

**`POST /api/v1/cases/{case_id}/images`** (upload) now also runs the assessment after the existing file validation:
| Quality result | Policy `reject_poor` (default) | Policy `flag_only` |
|---|---|---|
| good | stored, 201 | stored, 201 |
| acceptable | stored, 201; the message lists the minor issues | same |
| poor | **422 `poor_image_quality`, nothing stored**; the full quality report is in `error.details[0]` | stored, 201, `recapture_recommended: true`, image `quality.status = poor_quality` |
| invalid | 422 `invalid_image` | 422 `invalid_image` |

Set the policy with `DERMAI_QUALITY_POLICY=reject_poor|flag_only`. The stored result is returned as `image.quality` in every case and image response (`null` for images uploaded before this feature).

**Recapture workflow:** the user takes or chooses a photo -> `quality-check` -> the client shows the status, message and advice -> good/acceptable: the user confirms and uploads; poor/invalid: the client offers *retake or choose another image* -> upload runs the same check again on the server (the server is the authority) -> the case only advances with an image whose `analysis_allowed` is true. **No analysis step may use an image with `analysis_allowed: false`**; the future analysis endpoint must enforce this.

## Database change
`case_images` gets two nullable columns, `quality_status` and `quality_json`. An existing development database is upgraded automatically at start-up (`upgrade_schema`); a new database gets them from `create_all`. No data is lost. A real migration tool is a later decision.

## Frontend (designed, not built)
After a file is chosen, call `quality-check`; show `status`, `message` and `advice`; disable "Create case and upload" for `poor_quality`/`invalid` (offer *Replace image*), and show a "you may continue" note for `acceptable_quality`. If the upload still returns `422 poor_image_quality`, show `error.details[0].message` and `advice`.

## Validation done, and what is not done
**Done:** automated tests on constructed images with known properties (sharp, blurred, dark, bright, small, half-black, low-contrast, corrupted, empty, text, unsupported format, oversized), boundary tests of every rule, configuration and environment-override tests, an EXIF-orientation test, a resolution-independence test, and a check that the result is JSON-safe and never contains a diagnosis.
**Not done:** comparing the decisions with reference quality labels assigned independently by people on real PAD-UFES-20 photos, and calibrating the thresholds against them. Reason: it needs a manually labelled set of real photos, which was left out of the current scope. Consequence: how often the module sends back good photos or lets bad ones through is **unknown**; the defaults are chosen conservatively (flag only extreme cases) and must be treated as untested.
**How to do it later (specification only):** label about 100 to 150 images by eye as good / acceptable / poor before looking at any module output, ideally by two people; compare with the module (3 x 3 table, sensitivity of "poor", false-rejection rate with confidence intervals); adjust thresholds on half of the labels and confirm on the other half; then set `DERMAI_QUALITY_THRESHOLDS_CALIBRATED=true`.

## Limitations
1. The decision accuracy on real photos is unmeasured (see above). The measurements are proxies. Sharpness is measured over the whole image, not the lesion: a sharp background with a blurry lesion passes. **Lesion visibility and background interference (hair, rulers, objects) are not assessed.**
2. Smooth, textureless skin can score low on sharpness even when in focus, which might affect some skin types or lesion classes more than others; check false rejections by class and skin type before relying on the gate.
3. The thresholds are provisional until validated, and any validation on PAD-UFES-20 smartphone photos does not automatically transfer to other cameras, skin tones or lighting.
4. Reference labels are subjective and come from non-experts; they describe photographic quality, not diagnostic usability.
5. Decoding happens up to three times per upload (validation, quality, later preprocessing). That is acceptable at this scale and can be optimised by passing the decoded image along.
6. The same file limits apply as for upload; images below the minimum side are already refused by the upload validation, so `low_resolution` appears mainly in the pre-upload check.

## Verify it yourself
```powershell
cd backend
python -m pytest tests\test_image_quality.py -v        # framework-free: 25 tests
python -m pytest -v                                      # everything, including tests\test_quality_api.py
uvicorn app.main:create_app --factory --reload           # then try POST /api/v1/images/quality-check in /docs
```

## Sources
DermAI SRS (Modules 3, 4 and 11); the Milestone 3 class notes (task description and starter implementation); OpenCV and Pillow documentation (Laplacian, EXIF orientation).
