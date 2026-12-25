import { Hono } from "hono";
import { aiChoicesSchema, aiKeySchema, aiProviderSchema, aiTaskSchema } from "../../../../shared/contracts";
import { parse, readJson } from "../../../http/validation";
import type { AiService } from "../application/ai-service";

export const aiAdminRoutes = (ai: AiService) =>
  new Hono()
    .get("/ai", async (c) => c.json(await ai.getSettings()))
    .put("/ai/choices", async (c) => {
      await ai.setChoices(parse(aiChoicesSchema, await readJson(c.req)));
      return c.json(await ai.getSettings());
    })
    .put("/ai/keys/:provider", async (c) => {
      await ai.setKey(parse(aiProviderSchema, c.req.param("provider")), parse(aiKeySchema, await readJson(c.req)).key);
      return c.json(await ai.getSettings());
    })
    .delete("/ai/keys/:provider", async (c) => {
      await ai.removeKey(parse(aiProviderSchema, c.req.param("provider")));
      return c.json(await ai.getSettings());
    })
    .get("/ai/models/:provider/:task", async (c) => c.json(await ai.listModels(parse(aiProviderSchema, c.req.param("provider")), parse(aiTaskSchema, c.req.param("task")))))
    .post("/ai/test/:task", async (c) => {
      const task = parse(aiTaskSchema, c.req.param("task"));
      const { text, image } = await ai.test(task, parse(aiChoicesSchema.shape[task], await readJson(c.req)));
      return c.json({ text, image: image && `data:${image.type};base64,${image.data}` });
    });
