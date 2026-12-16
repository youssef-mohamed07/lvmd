"use client";

import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, ImagePlus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { resetContent, saveContent } from "@/app/admin/actions";
import type { Field, Section, SectionValue } from "@/lib/site-content";
import { uploadImage } from "@/lib/upload-image";
import { ConfirmDelete } from "./ConfirmDelete";
import { cardClass, inputClass, labelClass, primaryButton, secondaryButton } from "./ui";
import { useUnsavedWarning } from "./useUnsavedWarning";

type FieldProps = { field: Field; value: unknown; onChange: (value: unknown) => void; upload: (file: File) => Promise<string | null> };

const hintClass = "mt-1 block text-[13px] leading-5 text-[#5a5a5a]";
const areaClass = `${inputClass} min-h-[92px] [field-sizing:content]`;
const iconButton = "grid h-11 w-11 place-items-center rounded-xl text-[#424242] transition hover:bg-[#f1f1f1] disabled:opacity-30";

const emptyItem = (fields: Field[]): SectionValue => Object.fromEntries(fields.map((field) => [field.name, field.kind === "list" || field.kind === "lines" ? [] : ""]));

function ImageField({ field, value, onChange, upload }: FieldProps) {
  return (
    <div>
      <p className={labelClass}>{field.label}</p>
      <div className="flex flex-wrap items-center gap-4">
        {value ? <img src={value as string} alt="" className="h-28 w-44 rounded-xl border border-[#202020]/8 bg-[#f5f5f5] object-contain" /> : null}
        <label className={`${secondaryButton} cursor-pointer focus-within:ring-4 focus-within:ring-[#202020]/10`}>
          <ImagePlus size={17} /> {value ? "Changer l’image" : "Choisir une image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            className="sr-only"
            onChange={async (event) => {
              const input = event.target;
              const file = input.files?.[0];
              const address = file && (await upload(file));
              input.value = "";
              if (address) onChange(address);
            }}
          />
        </label>
      </div>
      {field.hint && <span className={hintClass}>{field.hint}</span>}
    </div>
  );
}

function ListField({ field, value, onChange, upload }: FieldProps & { field: Extract<Field, { kind: "list" }> }) {
  const items = value as SectionValue[];
  const fixed = field.min === field.max;
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <fieldset>
      <legend className="text-[17px] font-bold">{field.label}</legend>
      {field.hint && <span className={hintClass}>{field.hint}</span>}
      <ol className="mt-3 space-y-4">
        {items.map((item, index) => (
          <li key={index} className="rounded-xl border border-[#202020]/10 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-[14px] font-bold">{field.item} {index + 1}</p>
              <div className="flex">
                <button type="button" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label={`Monter : ${field.item} ${index + 1}`} className={iconButton}><ArrowUp size={17} /></button>
                <button type="button" disabled={index === items.length - 1} onClick={() => move(index, index + 1)} aria-label={`Descendre : ${field.item} ${index + 1}`} className={iconButton}><ArrowDown size={17} /></button>
                {!fixed && (
                  <button type="button" disabled={items.length <= field.min} onClick={() => onChange(items.filter((_, other) => other !== index))} aria-label={`Retirer : ${field.item} ${index + 1}`} className={iconButton}><Trash2 size={17} /></button>
                )}
              </div>
            </div>
            <Fields fields={field.fields} value={item} onChange={(next) => onChange(items.map((current, other) => (other === index ? next : current)))} upload={upload} />
          </li>
        ))}
      </ol>
      {!fixed && items.length < field.max && (
        <button type="button" onClick={() => onChange([...items, emptyItem(field.fields)])} className={`${secondaryButton} mt-4`}><Plus size={17} /> Ajouter</button>
      )}
    </fieldset>
  );
}

function FieldInput(props: FieldProps) {
  const { field, value, onChange } = props;
  if (field.kind === "list") return <ListField {...props} field={field} />;
  if (field.kind === "image") return <ImageField {...props} />;
  return (
    <label className="block">
      <span className={labelClass}>{field.label}</span>
      {field.kind === "text" ? (
        <input
          type={field.format === "phone" ? "tel" : field.format === "email" ? "email" : "text"}
          value={value as string}
          maxLength={field.max}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      ) : field.kind === "area" ? (
        <textarea value={value as string} maxLength={field.max} onChange={(event) => onChange(event.target.value)} className={areaClass} />
      ) : (
        <textarea value={(value as string[]).join("\n")} onChange={(event) => onChange(event.target.value.split("\n"))} className={areaClass} />
      )}
      {field.hint && <span className={hintClass}>{field.hint}</span>}
    </label>
  );
}

function Fields({ fields, value, onChange, upload }: { fields: Field[]; value: SectionValue; onChange: (value: SectionValue) => void; upload: FieldProps["upload"] }) {
  return (
    <div className="space-y-5">
      {fields.map((field) => (
        <FieldInput key={field.name} field={field} value={value[field.name]} onChange={(next) => onChange({ ...value, [field.name]: next })} upload={upload} />
      ))}
    </div>
  );
}

export function ContentForm({ section, initial, changed }: { section: Section; initial: SectionValue; changed: boolean }) {
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(0);
  const [pending, startTransition] = useTransition();
  useUnsavedWarning(dirty);

  const upload = async (file: File): Promise<string | null> => {
    setError("");
    setUploading((count) => count + 1);
    const result = await uploadImage(file);
    setUploading((count) => count - 1);
    if (result.ok) return `/media/${result.id}`;
    setError(result.error);
    return null;
  };

  const save = () =>
    startTransition(async () => {
      setError("");
      setNotice("");
      try {
        const problem = await saveContent(section.key, value);
        if (problem) {
          setError(problem);
          return;
        }
        setDirty(false);
        setNotice("C’est en ligne.");
      } catch {
        setError("L’enregistrement a échoué. Vos modifications sont toujours ici : réessayez.");
      }
    });

  return (
    <>
      <Link href="/admin/contenu" className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#5a5a5a] hover:text-[#202020]">
        <ArrowLeft size={16} /> Tout le contenu
      </Link>
      <h1 className="mt-2 text-[26px] font-extrabold leading-tight">{section.title}</h1>

      <div className="mt-6 space-y-5 lg:grid lg:grid-cols-[1fr_300px] lg:items-start lg:gap-5 lg:space-y-0">
        <div className={`${cardClass} min-w-0 p-5 sm:p-6`}>
          <Fields
            fields={section.fields}
            value={value}
            onChange={(next) => { setValue(next); setDirty(true); setNotice(""); }}
            upload={upload}
          />
        </div>

        <aside className="sticky bottom-3 space-y-4 lg:bottom-auto lg:top-5">
          <div className={`${cardClass} p-4 shadow-[0_10px_30px_rgba(32,32,32,.12)] sm:p-5 lg:shadow-none`}>
            <button type="button" disabled={pending || uploading > 0} onClick={save} className={`${primaryButton} w-full`}>
              {pending ? "Enregistrement…" : uploading > 0 ? "Envoi de l’image…" : "Enregistrer et mettre en ligne"}
            </button>
            <div aria-live="polite" className="text-[14px] font-medium">
              {error && <p role="alert" className="mt-3 text-[#b42318]">{error}</p>}
              {notice && <p className="mt-3 text-[#1f5445]">{notice}</p>}
              {dirty && !error && <p className="mt-3 text-[#5a5a5a]">Modifications non enregistrées.</p>}
            </div>
            <a href={section.path} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#424242] hover:text-[#202020]">
              <ExternalLink size={16} /> Voir sur le site
            </a>
          </div>
        </aside>

        {changed && (
          <ConfirmDelete
            label="Revenir au contenu d’origine"
            question="Vos modifications de cette rubrique seront effacées."
            confirm="Effacer mes modifications"
            onConfirm={() => resetContent(section.key)}
          />
        )}
      </div>
    </>
  );
}
