import { useState } from "react";
import { CheckIcon, EnvelopeClosedIcon, EyeOpenIcon, LockClosedIcon } from "@radix-ui/react-icons";
import { Badge } from "@/components/ui/badge";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import ImageUploader from "@/features/media/ImageUploader";
import { initials, MemberAvatar } from "./MemberAvatar";
import type { Actor } from "./permissions";

type Preset = NonNullable<Actor["avatarPreset"]>;
type AvatarChoice = Preset | "initials";

const copy = {
  en: {
    about: "About you",
    aboutIntro: "Your name and bio appear beside every recipe you share.",
    name: "Display name",
    nameHint: "Required. How the community sees you.",
    bio: "Bio",
    bioHint: "Optional. Where you cook, who taught you, what you love to make.",
    bioPlaceholder: "For example: Abuela’s kitchen in Michoacán taught me everything I know about mole.",
    avatar: "Avatar",
    avatarIntro: "Upload a photo or pick a symbol.",
    photoTile: "Your photo",
    photoInUse: "Your photo is what people see. Remove it to pick a symbol instead.",
    choices: { initials: "My initials", chile: "Chile pepper", corn: "Corn", lime: "Lime" },
    privacy: "Privacy",
    privacyIntro: "Your email address is never shown publicly.",
    savedPublic: "Show my saved recipes on my profile",
    savedHint: "When this is off, only your published recipes are visible to others.",
    device: "Device privacy settings",
    preview: "How others see you",
    onProfile: "Your profile",
    onRecipes: "On your recipes",
    by: "By",
    noBio: "No bio yet.",
    publicFavorites: "Public favorites",
    privateFavorites: "Private favorites",
    unsaved: "You have unsaved changes.",
    save: "Save changes",
    cancel: "Cancel",
    member: "Member",
    account: "Account",
    accountIntro: "The email you sign in with.",
    email: "Sign-in email",
    verified: "Verified",
    count: (n: number, max: number) => `${n}/${max}`,
  },
  es: {
    about: "Sobre ti",
    aboutIntro: "Tu nombre y biografía aparecen junto a cada receta que compartes.",
    name: "Nombre público",
    nameHint: "Obligatorio. Así te verá la comunidad.",
    bio: "Biografía",
    bioHint: "Opcional. Dónde cocinas, quién te enseñó, qué te encanta preparar.",
    bioPlaceholder: "Por ejemplo: la cocina de mi abuela en Michoacán me enseñó todo lo que sé del mole.",
    avatar: "Avatar",
    avatarIntro: "Sube una foto o elige un símbolo.",
    photoTile: "Tu foto",
    photoInUse: "Los demás ven tu foto. Elimínala para elegir un símbolo.",
    choices: { initials: "Mis iniciales", chile: "Chile", corn: "Maíz", lime: "Lima" },
    privacy: "Privacidad",
    privacyIntro: "Tu correo electrónico nunca se muestra públicamente.",
    savedPublic: "Mostrar mis recetas guardadas en mi perfil",
    savedHint: "Si está desactivado, los demás solo verán tus recetas publicadas.",
    device: "Configuración de privacidad del dispositivo",
    preview: "Cómo te ven los demás",
    onProfile: "Tu perfil",
    onRecipes: "En tus recetas",
    by: "Por",
    noBio: "Aún sin biografía.",
    publicFavorites: "Favoritos públicos",
    privateFavorites: "Favoritos privados",
    unsaved: "Tienes cambios sin guardar.",
    save: "Guardar cambios",
    cancel: "Cancelar",
    member: "Miembro",
    account: "Cuenta",
    accountIntro: "El correo con el que inicias sesión.",
    email: "Correo de inicio de sesión",
    verified: "Verificado",
    count: (n: number, max: number) => `${n}/${max}`,
  },
};

const symbols: Record<Preset, string> = { chile: "🌶️", corn: "🌽", lime: "🍋" };
const length = (value: string) => Array.from(value).length;

/** Stitch onboarding pattern: form sections on the left, a sticky preview on the right (desktop only). */
export default function ProfileSettingsForm({
  language,
  memberId,
  displayName,
  bio,
  avatarPreset,
  avatarAssetId,
  savedListPublic,
  email,
  mediaAvailable,
  error,
  cancelHref,
  privacyHref,
}: {
  language: "en" | "es";
  memberId: string;
  displayName: string | null;
  bio: string;
  avatarPreset: Actor["avatarPreset"];
  avatarAssetId: string | null;
  savedListPublic: boolean;
  email?: string;
  mediaAvailable: boolean;
  error?: string;
  cancelHref: string;
  privacyHref: string;
}) {
  const t = copy[language];
  const initial = {
    name: displayName ?? "",
    bio,
    avatar: (avatarPreset ?? "initials") as AvatarChoice,
    savedPublic: savedListPublic,
  };
  const [name, setName] = useState(initial.name);
  const [about, setAbout] = useState(initial.bio);
  const [avatar, setAvatar] = useState<AvatarChoice>(initial.avatar);
  const [savedPublic, setSavedPublic] = useState(initial.savedPublic);
  const [photo, setPhoto] = useState(avatarAssetId);
  const dirty =
    name !== initial.name ||
    about !== initial.bio ||
    avatar !== initial.avatar ||
    savedPublic !== initial.savedPublic;
  const preset = avatar === "initials" ? null : avatar;

  return (
    <form
      method="post"
      className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8"
      aria-describedby={error ? "settings-error" : undefined}
    >
      <input type="hidden" name="avatarPreset" value={preset ?? ""} />
      <input type="hidden" name="savedListPublic" value={String(savedPublic)} />
      <div className="flex flex-col gap-6 lg:col-span-8">
        <section aria-label={t.preview} className="lg:hidden">
          <ProfilePreview t={t} memberId={memberId} name={name} about={about} photo={photo} preset={preset} savedPublic={savedPublic} compact />
        </section>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="type-headline-sm m-0">{t.about}</h2>
            </CardTitle>
            <CardDescription>{t.aboutIntro}</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={error ? true : undefined}>
                <div className="flex items-baseline justify-between gap-4">
                  <FieldLabel htmlFor="display-name">{t.name}</FieldLabel>
                  <span aria-hidden="true" className="text-xs text-muted-foreground tabular-nums">
                    {t.count(length(name), 80)}
                  </span>
                </div>
                <Input
                  id="display-name"
                  name="displayName"
                  required
                  maxLength={80}
                  autoComplete="nickname"
                  value={name}
                  onChange={(event) => setName(event.currentTarget.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={`display-name-hint${error ? " settings-error" : ""}`}
                />
                <FieldDescription id="display-name-hint">{t.nameHint}</FieldDescription>
                {error && <FieldError>{error}</FieldError>}
              </Field>
              <Field>
                <div className="flex items-baseline justify-between gap-4">
                  <FieldLabel htmlFor="bio">{t.bio}</FieldLabel>
                  <span aria-hidden="true" className="text-xs text-muted-foreground tabular-nums">
                    {t.count(length(about), 400)}
                  </span>
                </div>
                <Textarea
                  id="bio"
                  name="bio"
                  maxLength={400}
                  rows={4}
                  placeholder={t.bioPlaceholder}
                  value={about}
                  onChange={(event) => setAbout(event.currentTarget.value)}
                  aria-describedby="bio-hint"
                />
                <FieldDescription id="bio-hint">{t.bioHint}</FieldDescription>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <h2 id="avatar-heading" className="type-headline-sm m-0">{t.avatar}</h2>
            </CardTitle>
            <CardDescription id="avatar-intro">{t.avatarIntro}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {photo && (
              <div className="flex items-center gap-4 rounded-xl bg-secondary-soft p-3">
                <MemberAvatar memberId={memberId} displayName={name} avatarAssetId={photo} className="size-14 rounded-lg" />
                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold">{t.photoTile}</span>
                  <span className="text-sm text-muted-foreground">{t.photoInUse}</span>
                </div>
              </div>
            )}
            {!photo && (
              <>
                <RadioGroup
                  value={avatar}
                  onValueChange={(value) => {
                    if (value !== null) setAvatar(value as AvatarChoice);
                  }}
                  aria-labelledby="avatar-heading"
                  aria-describedby="avatar-intro"
                  className="grid grid-cols-2 gap-3 sm:grid-cols-4"
                >
                  {(["initials", "chile", "corn", "lime"] as const).map((choice) => (
                    <label
                      key={choice}
                      htmlFor={`avatar-${choice}`}
                      className="relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 py-4 text-center text-sm font-semibold transition-[background-color,box-shadow] hover:bg-muted has-[[data-checked]]:bg-card has-[[data-checked]]:shadow-md has-[[data-checked]]:ring-2 has-[[data-checked]]:ring-primary has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring"
                    >
                      <Radio
                        id={`avatar-${choice}`}
                        value={choice}
                        className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full border border-input bg-card outline-none data-checked:border-primary data-checked:bg-primary"
                      >
                        <RadioIndicator>
                          <CheckIcon aria-hidden="true" className="size-4 text-primary-foreground" />
                        </RadioIndicator>
                      </Radio>
                      <span
                        aria-hidden="true"
                        className="flex size-14 items-center justify-center rounded-full bg-accent font-serif text-2xl text-primary-ink"
                      >
                        {choice === "initials" ? initials(name) : symbols[choice]}
                      </span>
                      {t.choices[choice]}
                    </label>
                  ))}
                </RadioGroup>
                <FieldSeparator />
              </>
            )}
            <ImageUploader
              purpose="avatar"
              available={mediaAvailable}
              spanish={language === "es"}
              currentAssetId={avatarAssetId}
              onSavedChange={setPhoto}
              showSaved={false}
            />
          </CardContent>
        </Card>

        <Card id="privacy" className="scroll-mt-6">
          <CardHeader>
            <CardTitle>
              <h2 className="type-headline-sm m-0">{t.privacy}</h2>
            </CardTitle>
            <CardDescription>{t.privacyIntro}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field orientation="horizontal" className="items-start justify-between gap-6 rounded-xl bg-muted p-4">
              <FieldContent>
                <FieldLabel htmlFor="saved-list">{t.savedPublic}</FieldLabel>
                <FieldDescription id="saved-list-hint">{t.savedHint}</FieldDescription>
              </FieldContent>
              <Switch
                id="saved-list"
                checked={savedPublic}
                onCheckedChange={setSavedPublic}
                aria-describedby="saved-list-hint"
              />
            </Field>
            <a href={privacyHref} className="self-start text-sm font-semibold text-primary-ink">
              {t.device}
            </a>
          </CardContent>
        </Card>

        {email && (
          <Card>
            <CardHeader>
              <CardTitle>
                <h2 className="type-headline-sm m-0">{t.account}</h2>
              </CardTitle>
              <CardDescription>{t.accountIntro}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 rounded-xl bg-muted p-4">
                <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                  <EnvelopeClosedIcon className="size-5" />
                </span>
                <dl className="m-0 flex min-w-0 flex-1 flex-col gap-0.5">
                  <dt className="text-xs font-medium text-muted-foreground">{t.email}</dt>
                  <dd className="m-0 text-base font-semibold break-all">{email}</dd>
                </dl>
                <Badge variant="tag">
                  <CheckIcon aria-hidden="true" />
                  {t.verified}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Small screens: clear the fixed Privacy preferences button. */}
        <div className="sticky bottom-20 z-10 flex sm:bottom-4 flex-wrap items-center justify-end gap-3 rounded-xl border border-border bg-card/95 p-3 shadow-md backdrop-blur-sm">
          <p role="status" className="m-0 text-sm text-muted-foreground">
            {dirty ? t.unsaved : ""}
          </p>
          <a href={cancelHref} data-slot="button" className={buttonVariants({ variant: "ghost" })}>
            {t.cancel}
          </a>
          <Button type="submit">{t.save}</Button>
        </div>
      </div>

      <aside aria-label={t.preview} className="hidden lg:sticky lg:top-6 lg:col-span-4 lg:block">
        <ProfilePreview t={t} memberId={memberId} name={name} about={about} photo={photo} preset={preset} savedPublic={savedPublic} />
      </aside>
    </form>
  );
}

/** A miniature of the real profile header and recipe byline, so the preview shows where the choices appear. */
function ProfilePreview({
  t,
  memberId,
  name,
  about,
  photo,
  preset,
  savedPublic,
  compact = false,
}: {
  t: (typeof copy)["en"];
  memberId: string;
  name: string;
  about: string;
  photo: string | null;
  preset: Preset | null;
  savedPublic: boolean;
  compact?: boolean;
}) {
  const shown = name.trim() || t.member;
  const avatar = (className: string, fallbackClassName?: string) => (
    <MemberAvatar memberId={memberId} displayName={name} avatarAssetId={photo} avatarPreset={preset} className={className} fallbackClassName={fallbackClassName} />
  );
  if (compact)
    return (
      <div className="flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-3.5 shadow-xs" aria-live="polite">
        {avatar("size-14 rounded-xl", "rounded-xl font-serif text-2xl")}
        <div className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold tracking-wider text-primary-ink uppercase">{t.preview}</span>
          <span className="truncate font-serif text-xl">{shown}</span>
          <span className="truncate text-sm text-muted-foreground">{about.trim() || t.noBio}</span>
        </div>
      </div>
    );
  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <p className="m-0 text-xs font-semibold tracking-wider text-primary-ink uppercase">{t.preview}</p>
      <figure className="m-0 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-3">
          {avatar("size-20 rounded-xl", "rounded-xl font-serif text-3xl")}
          <p className="type-headline-sm m-0 break-words">{shown}</p>
          <p className={cn("m-0 text-sm break-words", about.trim() ? "text-foreground" : "text-muted-foreground")}>
            {about.trim() || t.noBio}
          </p>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            {savedPublic ? (
              <EyeOpenIcon aria-hidden="true" className="size-4 text-primary-ink" />
            ) : (
              <LockClosedIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            )}
            {savedPublic ? t.publicFavorites : t.privateFavorites}
          </span>
        </div>
        <figcaption className="sr-only">{t.onProfile}</figcaption>
      </figure>
      <figure className="m-0 flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <figcaption className="text-xs font-semibold text-muted-foreground">{t.onRecipes}</figcaption>
        <p className="m-0 text-sm">
          {t.by} <span className="font-semibold text-primary-ink underline underline-offset-2">{shown}</span>
        </p>
      </figure>
    </div>
  );
}
