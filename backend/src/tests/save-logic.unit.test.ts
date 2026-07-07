import { describe, expect, it } from 'vitest';
import { canUnsave, getSaveAction } from '../domain/save-logic';

describe('save/unsave business logic (unit)', () => {
    it('returns create when save record does not exist', () => {
        expect(getSaveAction(null)).toBe('create');
    });

    it('returns noop for active save (idempotent)', () => {
        const existing = { id: 1, deletedAt: null };
        expect(getSaveAction(existing)).toBe('noop');
    });

    it('returns reactivate for soft-deleted save', () => {
        const existing = { id: 2, deletedAt: new Date('2026-01-01T00:00:00.000Z') };
        expect(getSaveAction(existing)).toBe('reactivate');
    });

    it('allows unsave only when save is active', () => {
        expect(canUnsave({ id: 1, deletedAt: null })).toBe(true);
        expect(canUnsave({ id: 1, deletedAt: new Date('2026-01-01T00:00:00.000Z') })).toBe(false);
        expect(canUnsave(null)).toBe(false);
    });
});
