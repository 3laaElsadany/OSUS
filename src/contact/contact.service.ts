import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Contact, ContactDocument } from './schema/contact.schema';
import { CreateContactDto, UpdateContactStatusDto } from './dto/create-contact.dto';

@Injectable()
export class ContactService {
  constructor(
    @InjectModel(Contact.name) private contactModel: Model<ContactDocument>,
  ) {}

  async create(createContactDto: CreateContactDto): Promise<ContactDocument> {
    const contact = new this.contactModel(createContactDto);
    return contact.save();
  }

  async findAll(): Promise<ContactDocument[]> {
    return this.contactModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<ContactDocument> {
    const contact = await this.contactModel.findById(id).exec();
    if (!contact) {
      throw new NotFoundException(`Contact message with ID ${id} not found`);
    }
    return contact;
  }

  async updateStatus(id: string, updateStatusDto: UpdateContactStatusDto): Promise<ContactDocument> {
    const contact = await this.contactModel
      .findByIdAndUpdate(id, { status: updateStatusDto.status }, { new: true })
      .exec();
    if (!contact) {
      throw new NotFoundException(`Contact message with ID ${id} not found`);
    }
    return contact;
  }

  async remove(id: string): Promise<void> {
    const result = await this.contactModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Contact message with ID ${id} not found`);
    }
  }
}
