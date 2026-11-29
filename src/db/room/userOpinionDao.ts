/**
 * UserOpinionDao - Android Room Dao Specification
 * Stores user opinions, ratings, and preferences to dynamically train the AI
 */

import { UserOpinionEntity } from './entities';

export class UserOpinionDao {
  private static readonly STORAGE_KEY = 'room_table_user_opinions';

  private getStore(): Record<string, UserOpinionEntity> {
    try {
      const data = localStorage.getItem(UserOpinionDao.STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  private saveStore(store: Record<string, UserOpinionEntity>): void {
    try {
      localStorage.setItem(UserOpinionDao.STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  public async insert(opinion: UserOpinionEntity): Promise<void> {
    const store = this.getStore();
    store[opinion.id] = opinion;
    this.saveStore(store);
  }

  public async getAll(): Promise<UserOpinionEntity[]> {
    const store = this.getStore();
    return Object.values(store).sort((a, b) => b.createdAt - a.createdAt);
  }

  public async getByCategory(category: UserOpinionEntity['category']): Promise<UserOpinionEntity[]> {
    const all = await this.getAll();
    return all.filter((o) => o.category === category);
  }

  public async delete(id: string): Promise<void> {
    const store = this.getStore();
    delete store[id];
    this.saveStore(store);
  }

  public async clearAll(): Promise<void> {
    localStorage.removeItem(UserOpinionDao.STORAGE_KEY);
  }

  /**
   * Generates a concise summary of learned user preferences to inject into AI prompts
   */
  public async getLearnedPreferenceSummary(): Promise<string> {
    const opinions = await this.getAll();
    if (opinions.length === 0) {
      return 'No specific prior opinions recorded yet.';
    }

    const positiveFeatures = opinions
      .filter((o) => o.sentiment === 'positive')
      .map((o) => o.featureContext)
      .slice(0, 5);

    const negativeFeatures = opinions
      .filter((o) => o.sentiment === 'negative')
      .map((o) => o.featureContext)
      .slice(0, 5);

    const tags = Array.from(new Set(opinions.map((o) => o.learnedContextTag).filter(Boolean)));

    return `Devotee Preferences & Learned Opinion History:
- Favorable/Liked Elements: ${positiveFeatures.join(', ') || 'None specified'}
- Avoided/Disliked Elements: ${negativeFeatures.join(', ') || 'None specified'}
- Behavioral Traits: ${tags.join(', ') || 'General'}`;
  }
}
