import Airtable from 'airtable';
import { JewelryDesign, Material, User } from '@/types';

// Initialize Airtable
const base = new Airtable({
  apiKey: process.env.EXPO_PUBLIC_AIRTABLE_API_KEY,
}).base(process.env.EXPO_PUBLIC_AIRTABLE_BASE_ID!);

class AirtableService {
  // User management
  async createUser(user: User): Promise<string> {
    try {
      const record = await base('Users').create({
        'User ID': user.id,
        'Email': user.email,
        'Name': user.name,
        'Avatar': user.avatar,
        'Created At': user.createdAt.toISOString(),
      });
      return record.id;
    } catch (error) {
      console.error('Error creating user in Airtable:', error);
      throw error;
    }
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    try {
      const records = await base('Users').select({
        filterByFormula: `{User ID} = "${userId}"`
      }).firstPage();

      if (records.length > 0) {
        await base('Users').update(records[0].id, {
          ...(updates.name && { 'Name': updates.name }),
          ...(updates.email && { 'Email': updates.email }),
          ...(updates.avatar && { 'Avatar': updates.avatar }),
        });
      }
    } catch (error) {
      console.error('Error updating user in Airtable:', error);
      throw error;
    }
  }

  // Design management
  async saveDesign(design: JewelryDesign): Promise<string> {
    try {
      const record = await base('Designs').create({
        'Design ID': design.id,
        'User ID': design.userId,
        'Name': design.name,
        'Description': design.description,
        'Category': design.category,
        'Materials': JSON.stringify(design.materials),
        'Images': JSON.stringify(design.images),
        'AR Model': JSON.stringify(design.arModel),
        'Price': design.price,
        'Is Public': design.isPublic,
        'Created At': design.createdAt.toISOString(),
        'Updated At': design.updatedAt.toISOString(),
      });
      return record.id;
    } catch (error) {
      console.error('Error saving design to Airtable:', error);
      throw error;
    }
  }

  async updateDesign(designId: string, updates: Partial<JewelryDesign>): Promise<void> {
    try {
      const records = await base('Designs').select({
        filterByFormula: `{Design ID} = "${designId}"`
      }).firstPage();

      if (records.length > 0) {
        const updateData: any = {};
        
        if (updates.name) updateData['Name'] = updates.name;
        if (updates.description) updateData['Description'] = updates.description;
        if (updates.category) updateData['Category'] = updates.category;
        if (updates.materials) updateData['Materials'] = JSON.stringify(updates.materials);
        if (updates.images) updateData['Images'] = JSON.stringify(updates.images);
        if (updates.arModel) updateData['AR Model'] = JSON.stringify(updates.arModel);
        if (updates.price !== undefined) updateData['Price'] = updates.price;
        if (updates.isPublic !== undefined) updateData['Is Public'] = updates.isPublic;
        if (updates.updatedAt) updateData['Updated At'] = updates.updatedAt.toISOString();

        await base('Designs').update(records[0].id, updateData);
      }
    } catch (error) {
      console.error('Error updating design in Airtable:', error);
      throw error;
    }
  }

  async getDesigns(userId: string): Promise<JewelryDesign[]> {
    try {
      const records = await base('Designs').select({
        filterByFormula: `{User ID} = "${userId}"`,
        sort: [{ field: 'Created At', direction: 'desc' }]
      }).all();

      return records.map(record => ({
        id: record.get('Design ID') as string,
        userId: record.get('User ID') as string,
        name: record.get('Name') as string,
        description: record.get('Description') as string,
        category: record.get('Category') as any,
        materials: JSON.parse(record.get('Materials') as string || '[]'),
        images: JSON.parse(record.get('Images') as string || '[]'),
        arModel: JSON.parse(record.get('AR Model') as string || 'null'),
        price: record.get('Price') as number,
        isPublic: record.get('Is Public') as boolean,
        createdAt: new Date(record.get('Created At') as string),
        updatedAt: new Date(record.get('Updated At') as string),
      }));
    } catch (error) {
      console.error('Error fetching designs from Airtable:', error);
      throw error;
    }
  }

  async deleteDesign(designId: string): Promise<void> {
    try {
      const records = await base('Designs').select({
        filterByFormula: `{Design ID} = "${designId}"`
      }).firstPage();

      if (records.length > 0) {
        await base('Designs').destroy(records[0].id);
      }
    } catch (error) {
      console.error('Error deleting design from Airtable:', error);
      throw error;
    }
  }

  // Materials management
  async saveMaterial(material: Material): Promise<string> {
    try {
      const record = await base('Materials').create({
        'Material ID': material.id,
        'Name': material.name,
        'Type': material.type,
        'Color': material.color,
        'Price': material.price,
        'Properties': JSON.stringify(material.properties),
      });
      return record.id;
    } catch (error) {
      console.error('Error saving material to Airtable:', error);
      throw error;
    }
  }

  async getMaterials(): Promise<Material[]> {
    try {
      const records = await base('Materials').select().all();

      return records.map(record => ({
        id: record.get('Material ID') as string,
        name: record.get('Name') as string,
        type: record.get('Type') as any,
        color: record.get('Color') as string,
        price: record.get('Price') as number,
        properties: JSON.parse(record.get('Properties') as string || '{}'),
      }));
    } catch (error) {
      console.error('Error fetching materials from Airtable:', error);
      throw error;
    }
  }

  // Analytics and logging
  async logEvent(eventName: string, userId: string, data: Record<string, any>): Promise<void> {
    try {
      await base('Events').create({
        'Event Name': eventName,
        'User ID': userId,
        'Data': JSON.stringify(data),
        'Timestamp': new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error logging event to Airtable:', error);
      // Don't throw error for analytics failures
    }
  }
}

export const airtableService = new AirtableService();
