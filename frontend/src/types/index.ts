export interface NewsCheckResult {
    id: number;
    analysis: {
        is_fake: boolean | null;
        confidence_score: number;
        reasons: string[];
        fact_check_notes: string;
        recommendations: string[];
        smart_queries?: string[];
        sources_analyzed?: number;
        fact_check_sources?: number;
        search_performed?: boolean;
        ai_analysis?: boolean;
    };
    keywords: string[];
    sources_checked: Source[];
    news_preview: string;
    full_text: string;
}

export interface Source {
    title: string;
    url: string;
    snippet: string;
    source: string;
}

export interface NewsCheckCreate {
    news_text?: string;
    image?: File;
    audio?: File;
    video?: File;
    include_web_search?: boolean;
}

export type InputType = 'text' | 'image' | 'audio' | 'video';
