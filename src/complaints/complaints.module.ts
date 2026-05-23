import { Module } from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { ComplaintsController } from './complaints.controller';
import { ComplaintOwnerOrAdminGuard } from './guards/complaint-owner-or-admin.guard';
import { Complaint, ComplaintSchema } from './schema/complaint.schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Complaint.name, schema: ComplaintSchema },
    ]),
  ],
  controllers: [ComplaintsController],
  providers: [ComplaintsService, ComplaintOwnerOrAdminGuard],
})
export class ComplaintsModule {}
