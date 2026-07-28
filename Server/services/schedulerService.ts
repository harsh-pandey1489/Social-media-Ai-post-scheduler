import cron from "node-cron";
import { Post } from "../models/Post.js";
import { Account } from "../models/Account.js";
import { ActivityLog } from "../models/ActivityLog.js";
import zernio from "../config/zernio.js";

export const initScheduler = () => {
  // Runs every minute
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();

      const postsToPublish = await Post.find({
        status: "scheduled",
        scheduledFor: { $lte: now },
      });

      if (postsToPublish.length === 0) return;

      console.log(
        `Found ${postsToPublish.length} scheduled post(s) at ${now.toISOString()}`
      );

      for (const post of postsToPublish) {
        try {
          const accounts = await Account.find({
            user: post.user,
            platform: { $in: post.platforms },
            status: "connected",
            zernioAccountId: { $exists: true },
          });

          if (accounts.length === 0) {
            console.log(
              `No connected accounts found for post ${post._id}`
            );

            post.status = "failed";
            await post.save();

            continue;
          }

          const zernioPlatforms = accounts.map((acc) => ({
            platform: acc.platform,
            accountId: acc.zernioAccountId!,
          }));

          const payload = {
            content: post.content,
            publishNow: true,
            ...(post.mediaUrl
              ? {
                  mediaItems: [
                    {
                      type: post.mediaType || "image",
                      url: post.mediaUrl,
                    },
                  ],
                }
              : {}),
            platforms: zernioPlatforms,
          };

          console.log(`Publishing post ${post._id}...`);

          const response = await zernio.posts.createPost({
            body: payload,
          });

          const publishPost =
            (response.data as any)?.post || response.data;

          if (!publishPost) {
            throw new Error("Invalid response received from Zernio.");
          }

          console.log(
            `Successfully published post ${post._id}`
          );

          // Mark as published
          post.status = "published";
          await post.save();

          // Save activity log (do not fail publishing if this fails)
          try {
            await ActivityLog.create({
              user: post.user,
              activityType: "POST_PUBLISHED",
              description: `Published post to ${accounts
                .map((a) => a.platform)
                .join(", ")}`,
              relatedPost: post._id,
            });
          } catch (logError: any) {
            console.error(
              "Failed to create activity log:",
              logError.message
            );
          }
        } catch (error: any) {
          console.error(
            `Failed to publish post ${post._id}:`,
            error?.response?.data || error.message
          );

          post.status = "failed";
          await post.save();
        }
      }

      console.log("Scheduler cycle completed.");
    } catch (error) {
      console.error("Scheduler error:", error);
    }
  });

  console.log("Scheduler service initialized.");
};