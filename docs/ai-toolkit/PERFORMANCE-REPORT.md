# Performance

* Each module is its own bundle, enqueued only on its screen; the Copilot only on post-editor screens; disabled modules register nothing.
* Model lists are cached 1 h (failures 5 min); history and conversations are paginated; indexes on user/date; usage rows hold no text.
* Streaming avoids waiting for complete responses; context trimming caps input size.
* Not measured: load tests, Lighthouse, memory profiling.
