
#include <stdint.h>

extern "C"
{

    __attribute__((visibility("default"))) void grayscale(uint8_t *pixels, int pixel_count)
    {
        for (int i = 0; i < pixel_count; i++)
        {
            int index = i * 4;

            uint8_t r = pixels[index];
            uint8_t g = pixels[index + 1];
            uint8_t b = pixels[index + 2];

            uint8_t gray = (r * 299 + g * 587 + b * 114 + 500) / 1000;

            pixels[index] = gray;
            pixels[index + 1] = gray;
            pixels[index + 2] = gray;
        }
    }
}
