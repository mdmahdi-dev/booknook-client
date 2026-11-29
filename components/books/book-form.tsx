"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  ImagePlus,
  Info,
  Link2,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { BookCover } from "@/components/books/book-cover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { uploadBookCover } from "@/lib/api";
import { CATEGORY_OPTIONS } from "@/lib/categories";
import { cn } from "cn";

export type BookFormValues = {
  title: string;
  author: string;
  category: string;
  image: string;
  description: string;
  totalCopies: number;
};

type FieldErrors = {
  title?: string;
  author?: string;
  category?: string;
  image?: string;
  description?: string;
  totalCopies?: string;
};

type BookFormProps = {
  mode: "create" | "edit";
  initialValues?: Partial<BookFormValues>;
  viewer?: { name: string; email: string };
  submitLabel: string;
  submittingLabel?: string;
  onSubmit: (values: BookFormValues) => Promise<void>;
  onCancel?: () => void;
  cancelLabel?: string;
};

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function BookForm({
  mode,
  initialValues,
  viewer,
  submitLabel,
  submittingLabel = "Saving...",
  onSubmit,
  onCancel,
  cancelLabel = "Cancel",
}: BookFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [author, setAuthor] = useState(initialValues?.author ?? "");
  const [category, setCategory] = useState(initialValues?.category ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? ""
  );
  const [totalCopies, setTotalCopies] = useState(
    initialValues?.totalCopies ? String(initialValues.totalCopies) : "1"
  );

  const [imageMode, setImageMode] = useState<"upload" | "url">(
    initialValues?.image ? "url" : "upload"
  );
  const [imageUrl, setImageUrl] = useState(initialValues?.image ?? "");
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initialValues?.image ?? "");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  /** Object URL created for the picked file; revoked when replaced or unmounted. */
  const coverUrlRef = useRef<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (coverUrlRef.current) {
        URL.revokeObjectURL(coverUrlRef.current);
      }
    };
  }, []);

  const categoryOptions = CATEGORY_OPTIONS.some(
    (option) => option.value === category
  )
    ? CATEGORY_OPTIONS
    : category
      ? [...CATEGORY_OPTIONS, { value: category, label: category }]
      : CATEGORY_OPTIONS;

  function revokeCoverUrl() {
    if (coverUrlRef.current) {
      URL.revokeObjectURL(coverUrlRef.current);
      coverUrlRef.current = null;
    }
  }

  function handleFile(file: File | null) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setFieldErrors((current) => ({
        ...current,
        image: "Choose an image file for the cover.",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((current) => ({
        ...current,
        image: "Cover images must be 5 MB or smaller.",
      }));
      return;
    }

    revokeCoverUrl();
    const objectUrl = URL.createObjectURL(file);
    coverUrlRef.current = objectUrl;

    setPickedFile(file);
    setPreviewUrl(objectUrl);
    setFieldErrors((current) => ({ ...current, image: undefined }));
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    handleFile(event.target.files?.[0] ?? null);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0] ?? null);
  }

  function clearCover() {
    revokeCoverUrl();
    setPickedFile(null);
    setImageUrl("");
    setPreviewUrl("");
    setUploadNote(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function validate(): BookFormValues | null {
    const errors: FieldErrors = {};
    const trimmedTitle = title.trim();
    const trimmedAuthor = author.trim();
    const trimmedDescription = description.trim();
    const copies = Number(totalCopies);

    if (trimmedTitle.length < 2) {
      errors.title = "Enter the book title (at least 2 characters).";
    }
    if (trimmedAuthor.length < 2) {
      errors.author = "Enter the author's name (at least 2 characters).";
    }
    if (!category) {
      errors.category = "Choose a category.";
    }
    if (!trimmedDescription) {
      errors.description = "Add a short description of the book.";
    }
    if (!Number.isInteger(copies) || copies < 1) {
      errors.totalCopies = "Total copies must be a whole number of 1 or more.";
    }

    const trimmedUrl = imageUrl.trim();

    if (!pickedFile) {
      if (!trimmedUrl) {
        errors.image = "Upload a cover image or paste an image URL.";
      } else if (!isHttpUrl(trimmedUrl)) {
        errors.image = "Enter a valid http:// or https:// image URL.";
      }
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return null;
    }

    return {
      title: trimmedTitle,
      author: trimmedAuthor,
      category,
      image: trimmedUrl,
      description: trimmedDescription,
      totalCopies: copies,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validate();

    if (!values) {
      return;
    }

    setIsSubmitting(true);

    try {
      let image = values.image;

      if (pickedFile) {
        setUploadNote("Uploading cover image...");
        image = await uploadBookCover(pickedFile);
        setUploadNote(null);
      }

      await onSubmit({ ...values, image });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not save the book. Please try again.";

      setUploadNote(null);
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-7" onSubmit={handleSubmit} noValidate>
      {mode === "create" && viewer ? (
        <div className="rounded-xl border border-dashed border-sage-300 bg-sage-50/70 p-4">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 size-4 shrink-0 text-sage-600" aria-hidden="true" />
            <div className="grid flex-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Adding as
                </p>
                <p className="mt-1 truncate text-sm font-medium text-foreground">
                  {viewer.name}
                </p>
              </div>
              <div>
                <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Email
                </p>
                <p className="mt-1 truncate text-sm font-medium text-foreground">
                  {viewer.email}
                </p>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
                These details come from your signed-in account and cannot be
                edited here.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <section className="space-y-4" aria-labelledby="book-details-heading">
        <div>
          <h2
            id="book-details-heading"
            className="font-display text-lg font-semibold text-foreground"
          >
            Book details
          </h2>
          <p className="text-xs text-muted-foreground">
            The essentials readers see on the shelf.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="book-title">Title</Label>
            <Input
              id="book-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="The name of the book"
              maxLength={300}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? "book-title-error" : undefined}
              disabled={isSubmitting}
              className="h-10"
            />
            {fieldErrors.title ? (
              <p id="book-title-error" role="alert" className="text-xs text-destructive">
                {fieldErrors.title}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="book-author">Author</Label>
            <Input
              id="book-author"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              placeholder="Who wrote it?"
              maxLength={200}
              aria-invalid={Boolean(fieldErrors.author)}
              aria-describedby={fieldErrors.author ? "book-author-error" : undefined}
              disabled={isSubmitting}
              className="h-10"
            />
            {fieldErrors.author ? (
              <p id="book-author-error" role="alert" className="text-xs text-destructive">
                {fieldErrors.author}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="book-category">Category</Label>
            <Select
              items={categoryOptions}
              value={category}
              onValueChange={(value) => {
                setCategory((value as string | null) ?? "");
                setFieldErrors((current) => ({
                  ...current,
                  category: undefined,
                }));
              }}
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="book-category"
                className="h-10 w-full"
                aria-invalid={Boolean(fieldErrors.category)}
              >
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.category ? (
              <p role="alert" className="text-xs text-destructive">
                {fieldErrors.category}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="book-copies">Total copies</Label>
            <Input
              id="book-copies"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={totalCopies}
              onChange={(event) =>
                setTotalCopies(event.target.value.replace(/[^\d]/g, ""))
              }
              aria-invalid={Boolean(fieldErrors.totalCopies)}
              aria-describedby={
                fieldErrors.totalCopies ? "book-copies-error" : "book-copies-hint"
              }
              disabled={isSubmitting}
              className="h-10"
            />
            {fieldErrors.totalCopies ? (
              <p id="book-copies-error" role="alert" className="text-xs text-destructive">
                {fieldErrors.totalCopies}
              </p>
            ) : (
              <p id="book-copies-hint" className="text-xs text-muted-foreground">
                How many copies can readers borrow?
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-description">Short description</Label>
          <Textarea
            id="book-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="A sentence or two about what makes this book worth reading..."
            rows={4}
            maxLength={10000}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "book-description-error" : undefined
            }
            disabled={isSubmitting}
          />
          {fieldErrors.description ? (
            <p id="book-description-error" role="alert" className="text-xs text-destructive">
              {fieldErrors.description}
            </p>
          ) : null}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="book-cover-heading">
        <div>
          <h2
            id="book-cover-heading"
            className="font-display text-lg font-semibold text-foreground"
          >
            Cover image
          </h2>
          <p className="text-xs text-muted-foreground">
            A cover makes a title easy to spot. Upload one, or link to an image.
          </p>
        </div>

        <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Cover image source">
            <button
              type="button"
              onClick={() => setImageMode("upload")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                imageMode === "upload"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              aria-pressed={imageMode === "upload"}
            >
              <Upload className="size-3.5" aria-hidden="true" />
              Upload
            </button>
            <button
              type="button"
              onClick={() => setImageMode("url")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                imageMode === "url"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              aria-pressed={imageMode === "url"}
            >
              <Link2 className="size-3.5" aria-hidden="true" />
              Image URL
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-[140px_1fr]">
            <div className="w-[120px] sm:w-[140px]">
              {previewUrl ? (
                <div className="relative">
                  <BookCover
                    src={previewUrl}
                    title={title || "Cover preview"}
                    className="aspect-2/3 w-full rounded-lg ring-1 ring-border"
                  />
                  <button
                    type="button"
                    onClick={clearCover}
                    disabled={isSubmitting}
                    className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-foreground text-background shadow-md transition-opacity hover:opacity-80 disabled:opacity-50"
                    aria-label="Remove cover image"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex aspect-2/3 w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-card text-center text-muted-foreground">
                  <ImagePlus className="size-5" aria-hidden="true" />
                  <span className="px-2 text-[0.65rem] leading-tight">
                    Cover preview
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-3">
              {imageMode === "upload" ? (
                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "rounded-lg border border-dashed p-4 text-center transition-colors",
                    isDragging
                      ? "border-primary bg-sage-50"
                      : "border-border bg-card"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    id="cover-file"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                  />
                  <label
                    htmlFor="cover-file"
                    className="flex cursor-pointer flex-col items-center gap-1 text-sm font-medium text-foreground"
                  >
                    <ImagePlus className="size-5 text-sage-600" aria-hidden="true" />
                    {pickedFile ? "Replace the cover" : "Choose a cover image"}
                    <span className="text-xs font-normal text-muted-foreground">
                      or drop a file here · JPG, PNG, WebP · max 5 MB
                    </span>
                  </label>
                  {pickedFile ? (
                    <p className="mt-2 truncate text-xs text-muted-foreground">
                      {pickedFile.name}
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="book-image-url" className="text-xs">
                    Image URL
                  </Label>
                  <Input
                    id="book-image-url"
                    type="url"
                    value={imageUrl}
                    onChange={(event) => {
                      revokeCoverUrl();
                      setPickedFile(null);
                      setImageUrl(event.target.value);
                      setPreviewUrl(event.target.value);
                      setFieldErrors((current) => ({
                        ...current,
                        image: undefined,
                      }));
                    }}
                    placeholder="https://example.com/cover.jpg"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.image)}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste a direct link to a book cover image.
                  </p>
                </div>
              )}

              {uploadNote ? (
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  {uploadNote}
                </p>
              ) : null}

              {fieldErrors.image ? (
                <p role="alert" className="text-xs text-destructive">
                  {fieldErrors.image}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{formError}</p>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting} className="sm:min-w-36">
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : null}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
