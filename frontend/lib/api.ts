const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export interface Author {
    id: number;
    name: string;
    email: string;
}

export interface Course {
    id: number;
    title: string;
}

export interface Post {
    id: number;
    content: string;
    createdAt: string;
    authorId: number;
    courseId: number;
    course?: Course;
    author: Author;
    hasSaved: boolean;
    savesCount: number;
    savedAt?: string;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface FeedResponse {
    posts: Post[];
    pagination: Pagination;
}

async function getHeaders(token: string | null) {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

export async function loginApi(email: string, password: string) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Check credentials and try again.');
    }
    return res.json();
}

export async function fetchCourses(token: string | null): Promise<Course[]> {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/courses`, { headers });
    if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error('Failed to fetch courses');
    }
    return res.json();
}

export async function fetchCoursePosts(
    courseId: number,
    page: number,
    token: string | null
): Promise<FeedResponse> {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}/posts?page=${page}&limit=5`, { headers });
    if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        if (res.status === 403) throw new Error('Forbidden');
        throw new Error('Failed to fetch posts');
    }
    return res.json();
}

export async function fetchSavedPosts(
    userId: number,
    page: number,
    token: string | null
): Promise<FeedResponse> {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/users/${userId}/saved?page=${page}&limit=5`, { headers });
    if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        if (res.status === 403) throw new Error('Forbidden');
        throw new Error('Failed to fetch saved posts');
    }
    return res.json();
}

export async function savePost(postId: number, token: string | null): Promise<void> {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/posts/${postId}/save`, {
        method: 'POST',
        headers,
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to save post');
    }
}

export async function unsavePost(postId: number, token: string | null): Promise<void> {
    const headers = await getHeaders(token);
    const res = await fetch(`${API_BASE_URL}/posts/${postId}/save`, {
        method: 'DELETE',
        headers,
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to unsave post');
    }
}
