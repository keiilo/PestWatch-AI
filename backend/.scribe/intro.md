# Introduction

REST API ng PestWatch AI: pag-scan ng peste at sakit ng halaman, IPM recommendations, scan history, at pag-manage ng mga user.

<aside>
    <strong>Base URL</strong>: <code>http://192.168.1.204:8000</code>
</aside>

    REST API ng PestWatch AI: pag-scan ng talong gamit ang AI, scan history, gabay sa peste at IPM recommendations.

    ## Pangunahing kaalaman
    - **Base path:** lahat ng URL ay nagsisimula sa `/api/v1` (URL-based versioning).
    - **Format:** ipadala ang `Accept: application/json`. JSON ang lahat ng sagot.
    - **Mga error:** iisang format, hal. `{ "message": "...", "status": 422, "errors": [{ "status": 422, "message": "...", "source": "email" }] }`.

    ## Seguridad
    - **Authentication:** JWT. Mag-login sa `POST /api/v1/login` at ipadala ang token sa `Authorization: Bearer {token}` (o sa HTTP-only cookie).
    - **Abilities (least privilege):** nakasulat sa token kung ano ang puwedeng gawin. Farmer: `scans:*`, `feedback:create`, `profile:*`. Manager: dagdag na `users:*`. Kapag kulang: **403**.
    - **Policies:** sariling scans lang ang makikita at mababago ng user (**403** sa iba).
    - **Rate limiting:** 60 request kada minuto bawat IP; 5 kada minuto sa login at register. Kapag lumampas: **429**.
    - **Audit trail:** naitatala ang bawat request at bawat pagbabago ng data (`GET /api/v1/audit-logs`, managers lang).

    ## Wika (`Accept-Language`)
    Ang paliwanag ng peste at ang IPM recommendations ay nasa wikang ipinadala: `en`, `fil` (default), `ceb`, `ilo`, `hil`, `bcl`, `war`, `pam`, `pag`.

    ## Idempotency (`Idempotency-Key`)
    Para sa `POST` at `PATCH`: kapag inulit ang request gamit ang parehong key (hal. nag-retry dahil mabagal ang net), ibabalik ang naunang sagot at **hindi gagawa ng doble** (header `Idempotent-Replayed: true`). Parehong key pero ibang laman: **422**. Habang tumatakbo pa ang una: **409**.

    ## Pagination, filter at sort
    20 bawat pahina (`?page=2`). Filter: `?filter[severity]=high&filter[pest]=aphids`. Sort: `?sort=-scanned_at`.

