export interface ProjectCardMetadata {
    clientName?: string
    coverImageUrl?: string
    tags?: string[]
    tools?: string
    budget?: string
}

const META_MARKER_REGEX = /\n*<!--hems-project-meta:([\s\S]*?)-->\s*$/

export function sanitizeImageUrl(raw?: string | null): string | undefined {
    const value = raw?.trim()
    if (!value) return undefined
    if (value.startsWith('/')) return value
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(value)) {
        return value
    }
    try {
        const parsed = new URL(value)
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.toString()
        }
    } catch {
        return undefined
    }
    return undefined
}

export function normalizeTags(raw: unknown): string[] {
    if (Array.isArray(raw)) {
        return Array.from(
            new Set(
                raw
                    .map((item) => (typeof item === 'string' ? item.trim() : ''))
                    .filter(Boolean)
            )
        )
    }
    if (typeof raw === 'string') {
        const trimmed = raw.trim()
        if (!trimmed) return []
        if (trimmed.startsWith('[')) {
            try {
                const parsed = JSON.parse(trimmed)
                if (Array.isArray(parsed)) return normalizeTags(parsed)
            } catch {
                // Fall through to comma-separated parsing
            }
        }
        return Array.from(
            new Set(
                trimmed
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean)
            )
        )
    }
    return []
}

export function encodeProjectDescriptionWithMeta(
    description: string | null | undefined,
    meta: ProjectCardMetadata
): string | null {
    const cleanDesc = (description ?? '').replace(META_MARKER_REGEX, '').trim()
    const payload: ProjectCardMetadata = {}
    if (meta.clientName?.trim()) payload.clientName = meta.clientName.trim()
    const safeCover = sanitizeImageUrl(meta.coverImageUrl)
    if (safeCover) payload.coverImageUrl = safeCover
    if (meta.tags && meta.tags.length > 0) payload.tags = meta.tags
    if (meta.tools?.trim()) payload.tools = meta.tools.trim()
    if (meta.budget?.trim()) payload.budget = meta.budget.trim()

    if (Object.keys(payload).length === 0) {
        return cleanDesc || null
    }

    const encoded = `<!--hems-project-meta:${JSON.stringify(payload)}-->`
    return cleanDesc ? `${cleanDesc}\n\n${encoded}` : encoded
}

export function extractProjectMetadata<T extends Record<string, any>>(row: T): T & {
    cleanDescription: string
    client_name: string | null
    cover_image_url: string | null
    tags: string[]
    tools: string | null
    budget: string | null
} {
    const rawDesc = typeof row.description === 'string' ? row.description : ''
    let fallbackMeta: ProjectCardMetadata = {}
    const match = rawDesc.match(META_MARKER_REGEX)
    if (match?.[1]) {
        try {
            const parsed = JSON.parse(match[1])
            if (parsed && typeof parsed === 'object') {
                fallbackMeta = parsed
            }
        } catch {
            // Ignore malformed metadata marker
        }
    }

    const cleanDescription = rawDesc.replace(META_MARKER_REGEX, '').trim()
    const clientName = (typeof row.client_name === 'string' && row.client_name.trim())
        ? row.client_name.trim()
        : (fallbackMeta.clientName?.trim() || null)
    const coverImageUrl = sanitizeImageUrl(
        (typeof row.cover_image_url === 'string' && row.cover_image_url.trim())
            ? row.cover_image_url
            : fallbackMeta.coverImageUrl
    ) ?? null
    const dbTags = normalizeTags(row.tags)
    const tags = dbTags.length > 0 ? dbTags : normalizeTags(fallbackMeta.tags)
    const tools = (typeof row.tools === 'string' && row.tools.trim())
        ? row.tools.trim()
        : (fallbackMeta.tools?.trim() || null)
    const budget = (typeof row.budget === 'string' && row.budget.trim())
        ? row.budget.trim()
        : (fallbackMeta.budget?.trim() || null)

    return {
        ...row,
        description: cleanDescription || null,
        cleanDescription,
        client_name: clientName,
        cover_image_url: coverImageUrl,
        tags,
        tools,
        budget,
    }
}
