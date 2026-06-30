using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Infrastructure.Data.Configurations;

public class BandConfiguration : IEntityTypeConfiguration<Band>
{
    public void Configure(EntityTypeBuilder<Band> b)
    {
        b.ToTable("Bands");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).IsRequired().HasMaxLength(200);
        b.Property(x => x.Genre).HasMaxLength(100);
        b.Property(x => x.Country).HasMaxLength(100);
        b.Property(x => x.Bio).HasMaxLength(2000);

        b.HasIndex(x => x.Name);
        b.HasIndex(x => x.Genre);

        b.HasMany(x => x.Albums)
            .WithOne(a => a.Band)
            .HasForeignKey(a => a.BandId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
