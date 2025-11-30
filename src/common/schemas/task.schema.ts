import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { TaskStatus } from 'src/common/enums/task.enum';

export type TasksDocument = HydratedDocument<Tasks>;

@Schema({ timestamps: true, collection: 'tasks' })
export class Tasks {
    id?: string;

    @Prop({ required: true })
    title: string;

    @Prop()
    description?: string;

    @Prop({ type: String, enum: TaskStatus })
    status: TaskStatus;

    created_at?: Date;
    updated_at?: Date;
}

export const TasksSchema = SchemaFactory.createForClass(Tasks);

TasksSchema.set('toJSON', {
    virtuals: true,
    transform: (doc, ret: any) => {
        ret.id = ret._id ? ret._id.toString() : null;
        ret.created_at = ret.createdAt ?? null;
        ret.updated_at = ret.updatedAt ?? null;

        delete ret._id;
        delete ret.__v;
        delete ret.createdAt;
        delete ret.updatedAt;
    },
});
