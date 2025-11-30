import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Tasks, TasksSchema } from 'src/common/schemas/task.schema';


@Global()
@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Tasks.name, schema: TasksSchema },
      ]
    ),

  ],
  controllers: [],
  providers: [],
  exports: [MongooseModule],
})
export class MongoDBSchemaModule { }
