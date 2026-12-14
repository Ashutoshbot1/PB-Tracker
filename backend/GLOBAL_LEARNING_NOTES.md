# Global Learning Notes

PB-Tracker backend notes for questions we discuss during implementation.

## 1. Understanding `process.env`

### What is `process.env`?

`process` represents the running Node.js program. `process.env` is the object that gives the program access to its environment variables. For example, `process.env.PORT` reads the variable named `PORT`. Its value is a string such as `"3000"`, or `undefined` if the variable is missing.

### How do variables get into `process.env`?

Node receives environment variables from whatever starts it, such as your shell. Application code can also load more variables after Node starts.

In PB-Tracker, `dotenv.config()` reads the local `.env` file when the app is started from the backend directory. If that file contains `PORT=3000` and `PORT` is unset, dotenv adds it to `process.env`. The file stores the text, dotenv reads it, and the application gets the value from `process.env.PORT`.

### How do I set `PORT` from the terminal?

Put `PORT=4000` immediately before the command:

```bash
PORT=4000 node -p 'process.env.PORT'
# Output: 4000
```

The shell passes `PORT=4000` to this Node command. Node already has the value when it starts, and `node -p` prints it. This setting applies to that run and leaves the `.env` file as it was.

### Which value wins if both are set?

Suppose `backend/.env` contains `PORT=3000`, and you start the app with `PORT=4000` before the command. The shell gives Node `"4000"` before the application runs. When `dotenv.config()` later reads `PORT=3000` from the file, it leaves the existing value in place by default. The app uses **4000**. If `PORT` is unset when the app starts, dotenv loads **3000** from the file.

### Why does the server use `env.PORT`?

```ts
process.env.PORT // "4000" (raw string)
env.PORT         // 4000 (validated number)
```

In PB-Tracker, `envSchema.parse(process.env)` converts the raw port to a number and checks that it is an integer from 1 to 65535. A missing or invalid value causes `parse()` to throw, so the server can stop before listening. Use the validated `env.PORT` in the server.

## 2. Liveness and readiness

### What does each check answer?

- **Liveness:** Can the Express server respond? PB-Tracker's `GET /health` should return HTTP `200 OK` with `{"status":"ok"}` while Express can handle the request. This check should succeed even when PostgreSQL is down.
- **Database readiness:** Can the API handle requests that need PostgreSQL? The readiness handler can run `SELECT 1` through `pg.Pool`. It should return HTTP `200 OK` if the query succeeds and `503 Service Unavailable` if it cannot reach or query the database.

### What happens if PostgreSQL goes down?

If Express is still running, **liveness passes** because Express can respond. **Readiness fails** because the API cannot reach PostgreSQL. Keeping these checks separate lets a platform stop sending traffic to an app that is temporarily unready without restarting a healthy Express process.

In PB-Tracker, implement and verify `GET /health` first. Add a separate database readiness route afterward.

## 3. When does updated_at change?

A column declared as `TIMESTAMPTZ NOT NULL DEFAULT now()` gets a timestamp when a new row is inserted without a value for that column. If both `created_at` and `updated_at` have this default, both are set when you insert the workout.

### What happens when you edit a workout?

Suppose you create a workout at 10:00. At 11:00, you change only its title:

```sql
UPDATE workouts
SET title = 'Leg Day'
WHERE id = 1;
```

Both timestamps still show 10:00. The update sets only `title`. To record the edit, also set `updated_at` in the query:

```sql
UPDATE workouts
SET title = 'Leg Day',
    updated_at = now()
WHERE id = 1;
```

Now `created_at` still shows 10:00, and `updated_at` shows 11:00. An ORM or a database trigger can automate this, but PB-Tracker's SQL update queries will set `updated_at` explicitly.

## 4. How Google Sign-In works in PB-Tracker

Google verifies the user's Google identity. PB-Tracker then finds or creates its own user record and starts a PB-Tracker session. Google identifies the Google account. PB-Tracker decides who owns a workout and what they can access.

```text
User → Google sign-in popup → Frontend receives the ID token
     → Backend verifies the token → PostgreSQL finds or creates the user
     → Backend creates a PB-Tracker session
```

### 1. The frontend opens Google Sign-In

The user clicks **Sign in with Google**. The frontend initializes Google's sign-in button with the **Web Client ID** we created for PB-Tracker. Google uses that ID to know which app is requesting sign-in. The user chooses or signs in to their account on Google's screen. PB-Tracker never receives their Google password.

### 2. Google returns a credential to the frontend

With the popup and JavaScript callback flow, Google calls a frontend function with an object like this:

```js
{
  credential: "eyJ...eyJ...abc",
  select_by: "btn"
}
```

`credential` contains the **complete signed Google ID token**. The `select_by` field describes how sign-in was triggered. It does not identify the user.

The frontend takes the complete `credential` string and forwards it to our proposed login endpoint, `POST /auth/google`. PB-Tracker can call the request field `idToken`:

```json
{ "idToken": "eyJ...eyJ...abc" }
```

`credential` and `idToken` carry the same string. The frontend should send the **whole token** because the backend needs its signature. Sending only a decoded `sub` would give the backend an account ID without any evidence that Google vouched for it.

[Google callback response reference](https://developers.google.com/identity/gsi/web/reference/js-reference#data_type_credentialresponse)

### 3. What is inside the ID token?

The ID token is a JWT made of three encoded parts: `header.payload.signature`.

- **Header:** Describes the signing algorithm and identifies the signing key.
- **Payload:** Carries claims about the token, the Google account, and the intended app.
- **Signature:** Allows the backend to verify that Google signed the token and that its contents have stayed intact.

A decoded payload can look like this. The values are examples:

```json
{
  "iss": "https://accounts.google.com",
  "aud": "pb-tracker-example.apps.googleusercontent.com",
  "sub": "109876543210123456789",
  "iat": 1796600000,
  "exp": 1796603600,
  "email": "ashutosh@example.com",
  "email_verified": true,
  "name": "Ashutosh",
  "picture": "https://example.com/profile.jpg"
}
```

| Claim | Meaning |
| --- | --- |
| `iss` | Who issued the token. Here it is Google. |
| `aud` | The app the token was issued for, identified by its Web Client ID. |
| `sub` | The subject, meaning the stable ID of the Google account. This is one field inside the token. |
| `iat` and `exp` | When Google issued the token and when it expires. |
| `email`, `name`, and `picture` | Profile details, when supplied. `picture` is a URL. The profile fields can be absent. |

Decoding makes the fields readable. It does not tell the backend whether the claims are trustworthy.

[Google ID token claims](https://developers.google.com/identity/openid-connect/openid-connect#an-id-tokens-payload)

### 4. How the backend knows it can trust the token

PB-Tracker passes the whole token to `verifyIdToken()` from `google-auth-library`, with the expected audience set to `env.GOOGLE_CLIENT_ID`. The library checks the signature using Google's public signing keys. It also checks the issuer, audience, and expiry.

| Incoming token | What happens |
| --- | --- |
| Signed by Google and issued for another app | Reject it because `aud` does not match PB-Tracker's Client ID. |
| Issued for PB-Tracker but expired | Reject it because `exp` has passed. |
| Someone changes the `sub` or `aud` in the payload | Reject it because the signature no longer matches. |
| Verification succeeds | Read `sub` from the verified payload and look up the user. |

The backend is checking two separate facts. The signature confirms the source and integrity of the token. The audience check confirms who the token was meant for.

[Google's Node.js verification guide](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)

### 5. How PB-Tracker finds or creates a user

The backend looks up the verified Google `sub` in `users.google_sub`. A match means the account already exists, so the backend uses that row's internal user ID. If there is no match, PB-Tracker creates a user and saves the Google subject ID plus any profile details it needs. Email can change, so use the stable Google subject for this lookup.

For example, a user can have these two IDs at the same time:

```text
users.google_sub = "109876543210123456789"  (Google account ID)
users.id         = 42                       (PB-Tracker user ID)
```

At sign-in, look up the user by `google_sub`. When saving their workout, set `workouts.user_id = 42`.

#### What if the Google token has no `sub`?

Token verification and account lookup answer different questions. Verification checks that Google signed the token, that it was issued for PB-Tracker, and that it is still valid. The `sub` claim tells PB-Tracker which Google account that token represents. Google documents `sub` as a required claim in its ID tokens, but our helper still checks that it actually has a usable value before returning it.

In the helper, `ticket.getPayload()` returns the whole verified payload. `payload?.sub` extracts the subject if the payload exists. If the payload is missing or the subject is empty, the helper throws. PB-Tracker cannot identify a Google account from this request, so it does not look up a user, create an account, or start a session. An email or profile name is not a substitute for the subject.

| What the backend sees | What PB-Tracker does |
| --- | --- |
| Token verification fails | Reject the request before trusting any claim from the token. |
| Verification returns a payload with no usable `sub` | Reject the login because the Google account cannot be identified. |
| Verified `sub` is present and matches `users.google_sub` | Use the existing account. |
| Verified `sub` is present but no row matches | Treat it as a new PB-Tracker user and create an account as part of sign-in. |

**Example:** If verification produces `sub = "109876543210123456789"` and PostgreSQL finds no user with that value, the Google identity is known. The person is new to PB-Tracker. If `sub` is missing, the backend cannot even make that lookup. This says nothing about whether the person already has a PB-Tracker account. It means this request did not establish their identity.

[Google ID token claims](https://developers.google.com/identity/openid-connect/openid-connect#an-id-tokens-payload)

### 6. How the next workout request knows the user

After successful sign-in, PB-Tracker needs its own session. One design is to generate a random session ID, store its association with `users.id = 42` on the server, and send the session ID to the browser in an HttpOnly cookie.

Later, when the user saves a workout, the browser sends the cookie with the request. The backend checks the session, resolves the internal user ID, and saves the workout for that user. The backend gets ownership from the session instead of accepting a user ID in the workout request body.

The Google ID token proves the user's identity at sign-in. The PB-Tracker session identifies the user on later app requests.

[Google's application session guidance](https://developers.google.com/identity/openid-connect/openid-connect#authenticate-the-user)

### Does the frontend need the same Client ID?

Yes. It's one **Web Client ID** with two roles.

| Where | What it does |
| --- | --- |
| Frontend | Configures the Google Sign-In button so Google issues a token for PB-Tracker. |
| Backend | Defines the expected token audience, so the backend accepts only tokens meant for PB-Tracker. |

**Authorized JavaScript origins** tells Google which browser URL is allowed to use the Client ID. It doesn't automatically give that ID to your frontend code. For example, if the frontend runs at `http://localhost:5173`, register that origin and explicitly configure the frontend with the ID. If using Vite, `frontend/.env` can expose it as `VITE_GOOGLE_CLIENT_ID`. The backend can read the same value as `GOOGLE_CLIENT_ID` from `backend/.env`.

The **Client ID** can be visible in the browser. The **Client Secret** belongs on the server when a flow requires it. The popup and ID token verification flow above uses the Client ID.

[Google Sign-In setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

## 5. Renting API access to a customer

### When the customer is another backend

Suppose a gym integrates PB-Tracker's workout statistics API into its own software. The gym's backend calls our backend to pull a report. There is no person choosing a Google account for each report request.

PB-Tracker can issue that gym its own API key. Each request identifies the gym's integration, and PB-Tracker checks what it is allowed to do, tracks its usage, and can revoke that credential without affecting a different gym. The gym stores its API key on its server. Its backend does not need PB-Tracker's Google Client ID to call the statistics API.

In an OAuth-based server-to-server integration, the **Client Credentials** grant is another option. The gym's backend authenticates to an authorization server, receives a short-lived access token, and uses it to call the API.

[OAuth Client Credentials](https://www.rfc-editor.org/rfc/rfc6749.html#section-4.4)

### When the customer website signs in real users

If that gym's website deliberately hosts PB-Tracker's Google Sign-In button, the site needs the public Web Client ID to configure the button. Its browser origin must also be authorized for that Client ID. The backend still verifies that the resulting ID token was issued for an expected audience before creating a user session. Registering the website origin allows it to use the sign-in flow. Paid API permissions come from the credential issued for that integration.

[Google Sign-In setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

| Example request | Who is acting? | What identifies them? |
| --- | --- | --- |
| The gym fetches its workout report. | The gym's backend. | The gym's API key or integration access token. |
| A member signs in, then opens a private workout. | The member. | Google ID token at sign-in, then the PB-Tracker session. |

## 6. Request validation with Zod

### Why do we need Zod if we already have TypeScript?

TypeScript checks our code while we write and compile it. A client can still send a missing field, a number, or a blank string at runtime. Annotating a value as `string` in TypeScript cannot validate the incoming JSON. Express uses `express.json()` to parse JSON into `req.body`. Zod then checks that the parsed value matches our schema.

### Why does the schema have a `body` wrapper?

The frontend sends `{ "idToken": " abc " }`. The backend middleware builds an object with `body: req.body`, `params: req.params`, and `query: req.query`, then passes that object to Zod. The schema describes the object passed to Zod, so `googleAuthSchema` puts the `idToken` rule under `body`. Future routes can use the same middleware with schemas that check path parameters or query parameters.

The rule is `z.string().trim().min(1)`. It requires a string, removes surrounding whitespace, and then checks that at least one character remains. This order makes `"   "` fail and turns `" abc "` into `"abc"`.

### What does `safeParse()` return?

The schema defines the rules. Calling `schema.safeParse(input)` runs them. The return value has two possible shapes:

```ts
// Success for { body: { idToken: " abc " } }
{ success: true, data: { body: { idToken: "abc" } } }

// Failure for { body: { idToken: "   " } }
{ success: false, error: zodError }
```

Each issue has a `code`, `path`, and `message`. In the blank-token example, the issue path is `["body", "idToken"]`. The current middleware takes the last path segment and returns it as the field name `idToken`.

**TypeScript connection.** This return value is a discriminated union. The `success` property tells TypeScript which shape it has. Inside `if (!result.success)`, the middleware can read `result.error.issues`. Since that branch throws, the code below it can read `result.data`.

On success, the middleware puts the parsed body back in `req.body`. When a schema also parses path or query parameters, the parsed values go into `res.locals.validatedParams` or `res.locals.validatedQuery`. Those values are available to handlers for the rest of that request. The middleware calls `next()` to continue to the controller.

### Does a successful shape check prove the Google token is valid?

A string like `"hello"` passes the Zod rule because it is a non-empty string. The Google verifier runs afterward. It checks the token's signature, issuer, audience, and expiration before the backend uses its `sub` claim. A valid request body only means the controller has the input it needs to attempt verification.

## 7. Centralized HTTP errors in Express

### What problem did the error middleware solve?

In Notes API, the read, update, and delete controllers each had a missing-note case. If each controller sends its own error JSON, the response format can drift between endpoints. The controller or validator can report what failed, while a single error handler decides how to send the HTTP response. PB-Tracker uses this pattern for Google sign-in validation.

### What does `AppError` add to JavaScript's `Error`?

`new AppError("Validation failed", 400, details)` creates an error object with a message, an HTTP status, and optional extra information.

- `extends Error` inherits the built-in error behavior. `super(message)` calls the parent constructor and sets the message. In a derived constructor, call `super()` before using `this`.
- `this.name = this.constructor.name` uses the actual class name for debugging. A `BadRequestError` instance gets the name `"BadRequestError"`.
- `readonly statusCode: number` declares a property that TypeScript lets the constructor initialize. `this.statusCode = statusCode` stores the supplied value.
- `details?: unknown` lets callers omit details or pass extra data such as a list of field issues. Code that needs to inspect an `unknown` value must narrow its type first.

`BadRequestError`, `UnauthorizedError`, and `NotFoundError` fix the status at `400`, `401`, and `404` respectively. For example, `BadRequestError` passes `super(message, 400, details)` to `AppError`. That sets `400` on the object. The error handler later uses it as the HTTP response status.

### How does a blank token turn into an HTTP 400?

1. The frontend sends `{ "idToken": "   " }` to `POST /auth/google`. Express parses the JSON and runs `validateWithZod(googleAuthSchema)` before the controller.
2. Zod rejects the blank value. The validation middleware reads the issue and throws `new BadRequestError("Validation failed", errors)`.
3. Express catches the synchronous throw and skips the remaining normal handlers. Passing an error to `next(error)` also enters the error flow. A plain `next()` continues the normal flow.
4. Express calls the error middleware registered after the routes. The four-argument signature `(err, req, res, next)` identifies it as error middleware. `err instanceof AppError` is true for a `BadRequestError` because it extends `AppError`.
5. The handler reads `err.statusCode` and uses `res.status(400)`. It puts the message and field errors in the JSON body. The status belongs to the HTTP response, so it does not need to appear in the JSON.

Malformed JSON fails earlier, during `express.json()`, and gets a `400` with `"Invalid JSON body"`. For unexpected errors, the handler returns a generic `500` response instead of exposing internal error details.

### What did we verify?

TypeScript checking passed. Actual HTTP requests to `POST /auth/google` with a missing, blank, or numeric `idToken` each returned `400` with a field error for `idToken`. A direct middleware check confirmed that a valid-shaped input with surrounding whitespace reached `next()` with the trimmed value. The Google sign-in success path still needs end-to-end verification.

**Recall check.** Which code sets `400` on the error object, which code transfers control to the error handler, and which code sends the HTTP response?

## 8. Finding or creating a user at Google sign-in

### Why do we look up the user by `google_sub`?

Google's verified `sub` identifies the Google account. Its primary email can change while the `sub` stays the same. Creating or selecting a separate Google account gives a different `sub`. PB-Tracker looks up `users.google_sub` and uses its own `users.id` as the ID for sessions and workout ownership.

### Why did `pool.query()` return an object when the user was missing?

`pool.query()` returns a query result even when PostgreSQL finds zero rows. For example, a match gives `rows: [{ id: 42 }]` and no match gives `rows: []`. Destructure `rows` from the result and return `rows[0] ?? null`. Applying `?? null` to the query result itself leaves the result object intact.

`pool.query<{ id: number }>(...)` tells TypeScript the expected shape of each selected row. `Promise<{ id: number } | null>` tells the caller that a lookup can finish without a match. In `WHERE google_sub = $1`, `$1` refers to the first value in the query's values array.

### What do `RETURNING id` and `ON CONFLICT DO NOTHING` do?

`RETURNING id` sends back the ID PostgreSQL generated for the row it inserted. When two sign-ins for the same new Google user race, `UNIQUE (google_sub)` allows a single user row. With `ON CONFLICT (google_sub) DO NOTHING`, the second insert returns an empty `rows` array. A follow-up lookup can then return the existing ID.

The service awaits the initial lookup and returns early when a user exists. It then tries the insert and returns the new ID if it gets one. After a conflict, it does one more lookup. If the ID is still missing, it throws an `Error`, which the central handler turns into a generic HTTP `500`. Any profile fields saved during signup come from the verified Google payload. The repository maps the Google `picture` field to PostgreSQL's `profile_picture` column.

**TypeScript connection.** An async repository call gives you a Promise immediately. A Promise is truthy even if it will eventually resolve to `null`, so `if (!result)` checks the outcome only after you `await` it. The resolver declares `Promise<number>` so TypeScript catches a path that falls through without returning an ID.

## 9. Redis basics and the Node connection

### What is Redis, and why does RAM matter?

Redis is a separate database server. In our example it stores a value under a key, such as `user42` under `SET user42 Ashutosh`. `GET user42` returns that value. Redis keeps its working data primarily in RAM. RAM is the computer's fast working memory. Fetching data already in RAM avoids a read from the storage device.

### What did we see with TTL?

`SET user42 Ashutosh EX 10` stores the key for ten seconds. In `redis-cli`, `GET user42` returned `"Ashutosh"` before expiry and `(nil)` afterward. The Node Redis client returns `null` when `get()` cannot find a key.

| Setting | Meaning |
| --- | --- |
| `EX` | Expire after a number of seconds. |
| `PX` | Expire after a number of milliseconds. |
| `EXAT` | Expire at a Unix timestamp in seconds. |
| `PXAT` | Expire at a Unix timestamp in milliseconds. |
| `KEEPTTL` | Keep the key's existing expiry when updating its value. |

### How does Node on the Mac reach Redis in Docker?

`docker exec ... redis-cli` runs the client inside the container. Our backend runs on the Mac, so Compose publishes `127.0.0.1:6379` on the Mac and forwards it to port `6379` in the Redis container. `createClient()` creates the Node client object. `connect()` opens its connection, and `ping()` verifies the connection by returning `PONG`.

In the Node REPL, `node --import tsx` let us import the TypeScript client and run one line at a time. We saw `ECONNREFUSED` while the Redis container was stopped. The client retried and connected after Redis started. Calling `connect()` again on that same open client gave `Socket already opened`. We used `ping()` to confirm it was connected.

**TypeScript connection.** `server.ts` uses top-level `await` to connect before `app.listen()`. Top level means the statement is directly in the module, outside a function. This works here because the backend is an ES module. Inside a function, `await` requires that function to be `async`.

## 10. Redis sessions and HTTP cookies

### Why does a session need a random token?

The backend learns the internal user ID during Google sign-in. A later workout request needs its own proof of that session. The backend creates a token with `randomBytes(32).toString("hex")`, which gives a 64-character string that is hard to guess, and saves it with the user's ID in Redis. The backend gets workout ownership from the session. A user ID supplied in a workout body is client input.

`createSession(userId)` saves `String(userId)` under `session:<token>` with `EX 3600`. It awaits the Redis write and returns the token. Because the function is `async`, `return sessionToken` fulfills its `Promise<string>`. If the write fails, the Promise rejects.

### How does the token get from the backend to a later request?

1. The controller creates the Redis session and calls `res.cookie()` to prepare the `Set-Cookie` response header. `res.status(200).json({ success: true })` sends the response. During testing, setting the cookie without ending the response caused the HTTP request to time out.
2. The browser stores `sessionToken` and sends it back in the `Cookie` request header when the cookie rules allow it. `HttpOnly` keeps the token out of browser JavaScript. `SameSite=Lax` keeps it out of cross-site requests such as a `POST` from another site while allowing navigation to our site through a normal link. Express `maxAge` uses milliseconds, so `3600 * 1000` matches Redis `EX 3600`.
3. `cookie-parser` runs before routes and makes the value available as `req.cookies.sessionToken`. It extracts the token from headers that contain other cookies too.

### What should the backend do if it cannot find the session?

`getSessionUserId(token)` uses exactly the key written by `createSession`. The first implementation omitted `session:` and returned `null` even for a live session. After adding the prefix, an active session returned a numeric ID and a missing or expired session returned `null`. The protected-route middleware will use that `null` result to return `401`.

**What we verified.** Temporary PostgreSQL tests covered concurrent inserts and optional profile fields. Resolver tests with mocked queries covered the lookup, insert, and conflict paths. Live Redis tests covered session creation, TTL, and active, missing, and expired lookups. HTTP tests verified the sign-in cookie with mocked dependencies and the incoming cookie parser. A full live Google sign-in test is still pending.

**Recall check.** Which header sends the token to the browser? Which header brings it back? Where does the backend get the workout owner's user ID?

### How does `res.locals` pass the verified user ID to the controller?

`res.locals` is an object Express provides for the current request and response. Once the auth middleware finds an active session, it assigns the ID from Redis to `res.locals.userId` and calls `next()`. The controller can use that ID for workout ownership. Express creates a fresh `res.locals` for the next request and sends response data through methods such as `res.json()`.

A missing or expired session is an authentication failure, so the middleware should throw `UnauthorizedError` for HTTP `401`. Saving a value in `res.locals` leaves the request in the current middleware until it calls `next()` or sends a response.

A temporary protected HTTP route verified the middleware with live Redis. Missing and expired sessions returned `401`. An active session reached the test controller with `res.locals.userId` set to `42`.

### Why does the frontend call `GET /auth/me`?

After a page refresh, the frontend can call this endpoint to learn which user is signed in. The route runs `requireAuth` first, so the controller receives the verified user ID in `res.locals`. A live Redis and HTTP check on the actual endpoint returned `200` with `{ userId: 42 }` for an active session and `401` for missing and expired sessions.

### Why does logout delete the Redis session as well as the cookie?

Clearing the cookie stops the browser from sending it. The session token can still authenticate requests while its Redis key exists. The backend revokes that token by deleting `session:<token>` with `DEL`. Redis returns zero if the key is already gone, so a second deletion can complete successfully.

A live Redis check returned user ID `42` before deletion and `null` afterward. A repeated deletion also completed successfully. The logout controller calls this function when a token is present and clears the cookie on every successful request. Live HTTP and Redis tests showed that logout returned an empty `204` with an expiring cookie for active, repeated, and no-cookie requests. Reusing the revoked token on `/auth/me` returned `401`.

### When should logout return HTTP 200 or 204?

Both status codes mean success. Use `200 OK` when the client should receive a response body, such as a JSON message. Use `204 No Content` when the status alone is enough. A `204` response can still include headers, so Express can clear the session cookie with `Set-Cookie` and finish with `res.status(204).end()`. The frontend should check the status instead of trying to parse an empty body as JSON.

[HTTP Semantics, section 15.3.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5)

## 11. Where Express middleware runs

Use `app.use()` before the routes for shared request parsing, such as `express.json()` and `cookieParser()`. Put the error handler after the routes. Use route middleware for behavior that depends on the endpoint. For example, workout creation needs an active session and its own Zod schema, while Google sign-in must be accessible before a user has a session. If every route in a router needs the same check, `router.use()` can register it once for that group.

[Express middleware guide](https://expressjs.com/en/guide/using-middleware/)

## 12. Types in the create-workout flow

### What is `Record<string, string>`?

`Record<Key, Value>` is a built-in TypeScript type for an object. In `Record<string, string>`, property names are strings and the values are strings. For example, a route such as `/workouts/:id` called with `/workouts/42` has a route parameter like `{ id: "42" }`. URL parameters arrive as text. The first type argument of Express's `Request` describes route params, and the third describes the request body. `POST /workouts` itself has no named route params.

### What type goes inside `pool.query<...>`?

The type argument describes one database row. `pool.query<CreatedWorkoutResponse>(...)` makes `rows` a `CreatedWorkoutResponse[]`. Writing an array type inside the brackets would tell TypeScript that each row is an array. The type helps catch a misspelled property when reading the result. PostgreSQL still determines the actual field names, so use aliases such as `user_id AS "userId"` and check the result at runtime.

### Why can a description be optional on input but nullable on output?

The client can omit `description` in the request. PostgreSQL returns `description: null` for a saved workout without a description. The input type uses `description?: string`. The response type uses `description: string | null` because the property is always present in the returned row.

### How does a new workout get its ID, owner, and visibility?

PostgreSQL generates `workouts.id` through its `SERIAL` primary key. The API uses the user ID from `requireAuth` as `workouts.user_id`. The workout schema defaults a missing `isPublic` to `false` and accepts an explicit boolean. The repository binds the values in the same order as the SQL columns because each placeholder reads its matching array position.

In the controller, `Request<unknown, unknown, CreateWorkoutBody>` types the already parsed request body. The first two type arguments are for route params and the response body. The controller sends the object returned by the service in the JSON `data` field. Passing a function there would omit that field during JSON serialization.

**What we verified.** A live Redis session and temporary PostgreSQL database backed HTTP tests of `POST /workouts`. Missing authentication returned `401`, invalid input returned `400`, and valid input returned `201` with the saved workout. Omitting visibility saved a private workout, and explicitly sending `true` saved a public workout. A user ID supplied in the request body did not change the owner.

### How do we name functions, schemas, and types across layers?

The controller and service can both use `createWorkout` because they handle the same operation in different layers. The controller handles the HTTP request and response. The service coordinates the work. An import alias such as `createWorkoutService` distinguishes them in the controller file. The repository uses `insertWorkout` because it performs a SQL insert.

Use camelCase for a schema variable such as `createWorkoutSchema` and PascalCase for types. `CreateWorkoutBody` describes the parsed request body. `InsertWorkoutData` includes the owner ID the repository needs. `CreatedWorkout` describes the saved workout object that goes in the response's `data` field.

## 13. Listing workouts for the signed-in user

`GET /workouts` reads a collection. Express matches it with `router.get("/")` inside the router mounted at `/workouts`. A route written as `/:id` handles a different URL and is for a single workout. The list uses the ID set by `requireAuth` in `res.locals.userId`.

In SQL, a `SELECT` lists its output fields immediately after the keyword. `RETURNING` produces rows from a write such as `INSERT`. Double-quoted aliases preserve exact casing, so `"userId"` and `"userID"` are different keys. The list filters by `user_id` and uses `ORDER BY id DESC` so the response has a stable newest-first order.

The repository returns `rows` directly. `CreatedWorkout[]` already includes an empty array. An empty collection is a successful read, so the endpoint returns `200` with `data: []`.

**What we verified.** A real HTTP test with Redis and temporary PostgreSQL returned `401` without a session, `200` with only the signed-in user's workouts in newest-first order, and `200` with an empty list for a user who had no workouts.

## 14. Reading a workout and checking access

`GET /workouts` lists the signed-in user's workouts. `GET /workouts/:id` opens one specific workout. A signed-in owner can open a private workout, and another signed-in user can open it while sharing is on.

The detail route runs `requireAuth`, then `validateWithZod(getWorkoutSchema)`, then the controller. Express supplies the original URL parameter as a string in `req.params.id`. Zod coerces it to a positive integer in PostgreSQL's `SERIAL` range. The validation middleware stores that number in `res.locals.validatedParams.id`, which the controller can use directly.

`findWorkoutByIdForViewer(workoutId, viewerId)` filters by the requested workout ID and checks ownership or public visibility in the query. The viewer ID comes from the Redis-backed session. A missing row results in the same `404` for a nonexistent workout and an inaccessible private workout. Missing authentication results in `401`.

**What we verified.** Live HTTP tests with Redis and temporary PostgreSQL covered invalid IDs, a signed-out request for a public workout, a private workout opened by its owner, a public workout opened by another signed-in user, and matching `404` responses for inaccessible and missing workouts. Turning sharing off also blocked the other user. The detail endpoint returns exercises and their sets. Section 15 explains how those sets are attached.

### When does a shared workout use the detail endpoint?

The My Workouts list contains workouts the signed-in user owns. A shared link or a click from a friend's profile can open the same `GET /workouts/:id` endpoint. The viewer ID is the signed-in user opening the workout, while the workout ID comes from the URL. With the current rule, any signed-in user with the link can open a workout while sharing is on. The detail endpoint checks access again on each request, so turning sharing off takes effect even if the viewer loaded a list earlier.

### Why does the workout detail include an exercise array?

The workout lookup checks access first. Once the service has a workout the viewer can read, it uses the workout ID to load exercises. The query sorts by `position` and then `id`. The response has `exercises: []` for a workout without exercises, and `videoUrls` can be `null` because the PostgreSQL array column is nullable.

`WorkoutDetail extends CreatedWorkout` adds the exercise array to the existing workout fields. Returning `{ ...workout, exercises }` builds that shape. An HTTP test with Redis and temporary PostgreSQL verified the ordered array, the empty array, and `404` for an inaccessible private workout. The list endpoint still returns workout summaries.

## 15. Exercise sets, weights, and create validation

### How does the workout detail load sets?

After reading the workout and its exercises, the service extracts the exercise IDs with `exercises.map((exercise) => exercise.id)`. One query loads the sets for all those IDs using `WHERE exercise_id = ANY($1::int[])`. `$1` is the first query parameter, `::int[]` casts it to an integer array, and `[exerciseIds]` passes the entire array as that one parameter.

`ORDER BY exercise_id, position, id` sorts left to right. Exercise ID groups each exercise’s rows in the result, position orders its sets, and set ID breaks ties. Each column is ascending by default. The service matches `set.exerciseId === exercise.id` and attaches the resulting array. An exercise with no sets gets `sets: []`. `WorkoutExercise` describes the initial exercise row, and `WorkoutExerciseWithSets` describes the exercise after sets have been attached.

A real HTTP check with Redis and a temporary PostgreSQL database verified correct set ownership, position order, an empty sets array, and `401` without a session.

### Where does weight belong?

Each set stores its own `weight_kg`, so sets within the same exercise can have different weights. The new migration adds `NUMERIC(6, 2)`, which allows six digits total, two after the decimal. PostgreSQL rounds excess fractional digits. The check constraint allows zero and rejects negative weights. Zero means no added weight, and a legacy row can have `NULL` when the weight was never recorded. Add changes in a new migration once the original has been applied.

The repository selects `weight_kg::double precision AS "weightKg"` so node-postgres returns a JavaScript number, such as `22.5`, while preserving `null`. The API type is `weightKg: number | null` on `ExerciseSet`.

### What does the create-exercise request do?

`POST /workouts/:workoutId/exercises` takes the parent workout ID from the URL and the exercise title, optional video links, and sets from the body. The backend checks ownership using the signed-in user ID. Inside one transaction, it inserts the exercise with `RETURNING`, uses the new exercise ID to insert all the sets, and combines the returned rows for `201 Created` after commit. The exercise insert and every set insert use the same database client. If the set insert fails, the transaction rolls back the exercise insert too.

The server appends the exercise at the next position within the workout. Lock the workout row before allocating that position so concurrent creates are serialized. For a new exercise, the service inserts sets in array order and the repository calculates the next position before each insert, starting at one.

The form can prefill three sets at ten reps and medium effort. The client sends the final values. `z.number().int().min(1)` requires a positive whole number for reps. A missing rep count should produce a validation error so a frontend bug cannot silently save a different workout. The create schema accepts a sets array and allows zero weight. A set must provide its reps, weight, and effort.

### How do TypeScript and Zod share effort values?

`SET_EFFORT` lives in `src/constants/exercise-effort.ts`. It maps names such as `EASY` to values such as `"easy"`. Use `SET_EFFORT.EASY` in application logic and `z.enum(SET_EFFORT)` in Zod. The accepted values are `easy`, `medium`, `hard`, and `very_hard`. PostgreSQL has its own check constraint, so changing the allowed values also requires a migration.

`as const` preserves the exact string types and makes the properties read-only to TypeScript. It does not freeze the object at runtime. The derived type looks up the value type for every key.

```ts
type EffortMap = typeof SET_EFFORT;
type Easy = EffortMap["EASY"];            // "easy"
type ExerciseEffort = EffortMap[keyof EffortMap];
// "easy" | "medium" | "hard" | "very_hard"
```

`keyof EffortMap` gives the keys `"EASY" | "MEDIUM" | "HARD" | "VERY_HARD"`. Indexing the type with those keys gives their values as a union. If a specific validator allows only a subset, `z.enum(SET_EFFORT).extract(["easy", "medium"])` keeps just those two values.

## 16. Creating an exercise and its sets

### What does the controller get from each middleware?

For `POST /workouts/42/exercises`, Express puts the original string `"42"` in `req.params.workoutId`. The route runs `requireAuth`, then the Zod validation middleware, then the controller. Authentication sets `res.locals.userId`. The validation middleware stores the parsed number `42` at `res.locals.validatedParams.workoutId` and replaces `req.body` with the parsed body. The controller passes these values to the service and sends `201 Created` after the service returns.

The body contains `title`, optional `videoUrls`, and `sets`. Each set contains `weightKg`, `reps`, and `effort`. Omitted video links are stored as SQL `NULL`, while an explicit empty array stays empty. PostgreSQL generates the exercise ID. The exercise insert returns it along with the saved fields, and the service passes that ID to each set insert.

### Why lock the workout before calculating the position?

The service runs `SELECT id FROM workouts WHERE id = $1 AND user_id = $2 FOR UPDATE` inside the transaction. Both IDs come from server-validated inputs, and the user ID comes from the session. A missing row results in `404`, including when the workout belongs to another user. The query reads the matching workout ID and locks that workout row until the transaction ends.

If two requests append exercises to workout 42, the second request waits for the first transaction’s lock. Once the first commits, the second calculates the next position from the current rows. `COALESCE(MAX(position), 0) + 1` starts at 1 for an empty workout and appends after the highest position when there are gaps. The repositories use the same approach for positions within an exercise. The service awaits each set insert so the next one can see the preceding insert.

### Why do the queries use one client?

`pool.connect()` borrows a particular connection. The service uses that client for `BEGIN`, the workout lock, the position lookups, the exercise and set inserts, and `COMMIT` or `ROLLBACK`. A transaction belongs to one connection. Separate `pool.query()` calls can use different connections, so they cannot reliably share one transaction. If a later set insert fails, `ROLLBACK` also undoes the earlier sets and the exercise.

### What does the inner catch do, and what does release do?

The outer catch handles the original failure and attempts `ROLLBACK`. The inner catch handles a rollback failure and sets `discardClient = true`. The service rethrows the original error so the initial cause is preserved.

`COMMIT` saves the transaction, and `ROLLBACK` undoes it. The service releases the borrowed connection separately in `finally`. After a successful commit or rollback, `client.release(false)` makes the connection available to the pool again. If rollback fails, `client.release(true)` removes the connection from the pool. With two open connections, discarding one leaves one open. The pool can open a replacement on demand up to its configured maximum.

**What we verified.** Local HTTP and PostgreSQL checks covered authenticated creation, request validation, rejection of a different owner, optional video URLs, ordered and empty sets, rollback of a partially written exercise, and distinct positions for concurrent creates.
