import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JsonDbModule } from './json-db/json-db.module';
import { TasksModule } from './tasks/tasks.module';
import { ProjectsModule } from './projects/projects.module';
import { CommentsModule } from './comments/comments.module';
import { StatsModule } from './stats/stats.module';

@Module({
  imports: [ConfigModule.forRoot(), JsonDbModule, AuthModule, TasksModule, ProjectsModule, CommentsModule, StatsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
