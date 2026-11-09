# Authenticating requests

To authenticate requests, include an **`Authorization`** header with the value **`"Bearer {YOUR_JWT_TOKEN}"`**.

All authenticated endpoints are marked with a `requires authentication` badge in the documentation below.

Mag-login gamit ang <code>POST /api/v1/login</code>, kopyahin ang <code>data.token</code>, at i-paste ito dito.
