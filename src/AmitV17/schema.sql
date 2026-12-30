BEGIN;
CREATE TABLE IF NOT EXISTS devotees(
 uid text PRIMARY KEY, phone text UNIQUE NOT NULL CHECK(phone ~ '^[+]91[6-9][0-9]{9}$'),
 display_name text NOT NULL CHECK(length(display_name) BETWEEN 1 AND 70),
 joined timestamptz NOT NULL DEFAULT now(), next_write timestamptz NOT NULL DEFAULT '-infinity');
CREATE TABLE IF NOT EXISTS days(uid text REFERENCES devotees, d date, n bigint NOT NULL DEFAULT 0, PRIMARY KEY(uid,d));
CREATE TABLE IF NOT EXISTS streams(uid text REFERENCES devotees, device uuid, d date, upto bigint NOT NULL, PRIMARY KEY(uid,device,d));
CREATE TABLE IF NOT EXISTS shards(d date, slot int, n bigint NOT NULL, PRIMARY KEY(d,slot));
CREATE OR REPLACE FUNCTION contribute(person text,source_id uuid,day_id date,upto_n bigint)
RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE old_n bigint; delta bigint; available timestamptz; ts timestamptz:=clock_timestamp();
BEGIN
 SELECT next_write INTO STRICT available FROM devotees WHERE uid=person FOR UPDATE;
 SELECT upto INTO old_n FROM streams WHERE uid=person AND device=source_id AND d=day_id;
 old_n:=coalesce(old_n,0);
 IF upto_n<=old_n THEN RETURN old_n; END IF;
 delta:=upto_n-old_n;
 IF delta>32 OR upto_n>600000 THEN RAISE EXCEPTION 'range' USING ERRCODE='P0002'; END IF;
 IF available>ts+interval '8 seconds' THEN RAISE EXCEPTION 'slow' USING ERRCODE='P0003'; END IF;
 UPDATE devotees SET next_write=greatest(ts,available)+interval '130 milliseconds'*delta WHERE uid=person;
 INSERT INTO streams VALUES(person,source_id,day_id,upto_n) ON CONFLICT(uid,device,d) DO UPDATE SET upto=excluded.upto;
 INSERT INTO days VALUES(person,day_id,delta) ON CONFLICT(uid,d) DO UPDATE SET n=days.n+excluded.n;
 INSERT INTO shards VALUES(day_id,hashtext(person)&127,delta) ON CONFLICT(d,slot) DO UPDATE SET n=shards.n+excluded.n;
 RETURN upto_n;
END $$;
CREATE TABLE IF NOT EXISTS registrations(
 id bigserial PRIMARY KEY,
 kind text NOT NULL CHECK(kind IN ('kalash','volunteer')),
 full_name text NOT NULL CHECK(length(full_name) BETWEEN 1 AND 70),
 phone text NOT NULL CHECK(phone ~ '^[+]91[6-9][0-9]{9}$'),
 members int NOT NULL DEFAULT 1 CHECK(members BETWEEN 1 AND 10),
 role text NOT NULL DEFAULT 'general' CHECK(length(role) <= 32),
 area text NOT NULL DEFAULT '' CHECK(length(area) <= 120),
 notes text NOT NULL DEFAULT '' CHECK(length(notes) <= 300),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','cancelled')),
 consent boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(kind, phone)
);
CREATE TABLE IF NOT EXISTS announcements(
 id bigserial PRIMARY KEY,
 title_hi text NOT NULL CHECK(length(title_hi) BETWEEN 1 AND 160),
 title_mr text NOT NULL DEFAULT '' CHECK(length(title_mr) <= 160),
 title_en text NOT NULL DEFAULT '' CHECK(length(title_en) <= 160),
 body_hi text NOT NULL CHECK(length(body_hi) BETWEEN 1 AND 600),
 body_mr text NOT NULL DEFAULT '' CHECK(length(body_mr) <= 600),
 body_en text NOT NULL DEFAULT '' CHECK(length(body_en) <= 600),
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS event_config(
 key text PRIMARY KEY CHECK(length(key) BETWEEN 1 AND 64),
 value text NOT NULL CHECK(length(value) <= 800),
 updated_at timestamptz NOT NULL DEFAULT now()
);
-- Keep pseudonymous anonymous Firebase UIDs separate from verified phone accounts.
CREATE TABLE IF NOT EXISTS guest_jap(
 uid text,
 d date,
 upto bigint NOT NULL DEFAULT 0,
 available timestamptz NOT NULL DEFAULT '-infinity',
 PRIMARY KEY(uid, d)
);
CREATE OR REPLACE FUNCTION contribute_guest(person text, day_id date, upto_n bigint)
RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE old_n bigint; delta bigint; at_time timestamptz; ts timestamptz := clock_timestamp();
BEGIN
 INSERT INTO guest_jap(uid, d) VALUES(person, day_id) ON CONFLICT DO NOTHING;
 SELECT upto, available INTO STRICT old_n, at_time FROM guest_jap WHERE uid=person AND d=day_id FOR UPDATE;
 IF upto_n <= old_n THEN RETURN old_n; END IF;
 delta := upto_n - old_n;
 IF delta > 32 OR upto_n > 600000 THEN RAISE EXCEPTION 'range' USING ERRCODE='P0002'; END IF;
 IF at_time > ts + interval '8 seconds' THEN RAISE EXCEPTION 'slow' USING ERRCODE='P0003'; END IF;
 UPDATE guest_jap SET upto=upto_n, available=greatest(ts, at_time) + interval '130 milliseconds' * delta WHERE uid=person AND d=day_id;
  INSERT INTO shards VALUES(day_id, hashtext(person) & 127, delta) ON CONFLICT(d, slot) DO UPDATE SET n=shards.n + excluded.n;
  RETURN upto_n;
END $$;
CREATE INDEX IF NOT EXISTS days_d_idx ON days(d);
CREATE INDEX IF NOT EXISTS guest_jap_d_idx ON guest_jap(d);
CREATE INDEX IF NOT EXISTS registrations_created_at_idx ON registrations(created_at DESC);
COMMIT;
