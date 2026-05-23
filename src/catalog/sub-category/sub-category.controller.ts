import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { SubCategoryService } from './sub-category.service';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from '../../common/upload/upload.service';

@ApiTags('SubCategories')
@Controller('sub-categories')
export class SubCategoryController {
  constructor(
    private readonly subCategoryService: SubCategoryService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new sub-category' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'The sub-category has been successfully created.',
  })
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() createSubCategoryDto: CreateSubCategoryDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      const uploadResult =
        await this.uploadService.uploadImageToCloudinary(file);
      createSubCategoryDto.image = uploadResult.secure_url;
    }
    return this.subCategoryService.create(createSubCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all sub-categories' })
  @ApiQuery({
    name: 'category',
    required: false,
    description: 'Filter by parent category ID',
  })
  findAll(@Query('category') category?: string) {
    const query = category ? { category } : {};
    return this.subCategoryService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a sub-category by ID' })
  findOne(@Param('id') id: string) {
    return this.subCategoryService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a sub-category' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Body() updateSubCategoryDto: UpdateSubCategoryDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      const uploadResult =
        await this.uploadService.uploadImageToCloudinary(file);
      updateSubCategoryDto.image = uploadResult.secure_url;
    }
    return this.subCategoryService.update(id, updateSubCategoryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a sub-category' })
  remove(@Param('id') id: string) {
    return this.subCategoryService.remove(id);
  }
}
