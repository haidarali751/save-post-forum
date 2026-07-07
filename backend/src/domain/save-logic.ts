export interface SaveRecordLike {
    id: number;
    deletedAt: Date | null;
}

export type SaveAction = 'create' | 'reactivate' | 'noop';

export function getSaveAction(existingSave: SaveRecordLike | null): SaveAction {
    if (!existingSave) return 'create';
    if (existingSave.deletedAt !== null) return 'reactivate';
    return 'noop';
}

export function canUnsave(existingSave: SaveRecordLike | null): boolean {
    return !!existingSave && existingSave.deletedAt === null;
}
