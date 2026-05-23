import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Address, AddressDocument } from './schema/address.schema';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressService {
  constructor(
    @InjectModel(Address.name) private addressModel: Model<AddressDocument>,
  ) {}

  async create(userId: string, createAddressDto: CreateAddressDto): Promise<Address> {
    const count = await this.addressModel.countDocuments({ user: userId });
    const isDefault = count === 0 ? true : createAddressDto.isDefault;

    const recipientName =
      createAddressDto.recipientName ||
      `${createAddressDto.firstName ?? ''} ${createAddressDto.lastName ?? ''}`.trim() ||
      undefined;

    if (isDefault) {
      await this.addressModel.updateMany(
        { user: userId },
        { $set: { isDefault: false } },
      );
    }

    const createdAddress = new this.addressModel({
      ...createAddressDto,
      recipientName,
      user: userId,
      isDefault,
    });
    return createdAddress.save();
  }

  async findAll(userId: string): Promise<Address[]> {
    return this.addressModel.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
  }

  async findOne(addressId: string, userId: string): Promise<Address> {
    const address = await this.addressModel.findOne({ _id: addressId, user: userId });
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    return address;
  }

  async update(
    addressId: string,
    userId: string,
    updateAddressDto: UpdateAddressDto,
  ): Promise<Address> {
    if (updateAddressDto.isDefault) {
      // If setting as default, unset others
      await this.addressModel.updateMany(
        { user: userId },
        { $set: { isDefault: false } },
      );
    }

    const address = await this.addressModel.findOneAndUpdate(
      { _id: addressId, user: userId },
      updateAddressDto,
      { new: true },
    );

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async remove(addressId: string, userId: string): Promise<void> {
    const result = await this.addressModel.deleteOne({ _id: addressId, user: userId });
    if (result.deletedCount === 0) {
      throw new NotFoundException('Address not found');
    }
  }

  async setDefault(addressId: string, userId: string): Promise<Address> {
    const address = await this.addressModel.findOne({ _id: addressId, user: userId });
    if (!address) {
        throw new NotFoundException('Address not found');
    }

    // Unset all others
    await this.addressModel.updateMany(
        { user: userId },
        { $set: { isDefault: false } }
    );

    // Set this one
    address.isDefault = true;
    return address.save();
  }
}
